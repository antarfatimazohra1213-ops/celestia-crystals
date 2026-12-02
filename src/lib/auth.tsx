import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { setAuthTokenGetter } from "@/lib/api-client";

/** Shape kept close to the storefront's previous account object so screens stay unchanged. */
export type StoreUser = {
  id: string;
  fullName: string | null;
  firstName: string | null;
  username: string | null;
  imageUrl: string | null;
  primaryEmailAddress: { emailAddress: string; verification: { status: "verified" | "unverified" } } | null;
};

type AuthState = { isLoaded: boolean; session: Session | null };

const AuthContext = createContext<AuthState>({ isLoaded: false, session: null });

function metadataText(user: User, key: string): string | null {
  const value: unknown = user.user_metadata[key];
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function toStoreUser(user: User): StoreUser {
  const fullName = metadataText(user, "full_name") ?? metadataText(user, "name");
  const firstName = fullName !== null ? (fullName.split(/\s+/)[0] ?? null) : null;
  const email = user.email ?? null;
  return {
    id: user.id,
    fullName,
    firstName,
    username: null,
    imageUrl: metadataText(user, "avatar_url") ?? metadataText(user, "picture"),
    primaryEmailAddress: email !== null
      ? { emailAddress: email, verification: { status: user.email_confirmed_at !== undefined && user.email_confirmed_at !== null ? "verified" : "unverified" } }
      : null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }): ReactNode {
  const [state, setState] = useState<AuthState>({ isLoaded: false, session: null });
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    setAuthTokenGetter(async () => {
      const { data } = await supabase.auth.getSession();
      return data.session?.access_token ?? null;
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ isLoaded: true, session });
    });
    void supabase.auth.getSession().then(({ data }) => {
      setState({ isLoaded: true, session: data.session });
    });
    return () => {
      listener.subscription.unsubscribe();
      setAuthTokenGetter(null);
    };
  }, []);

  useEffect(() => {
    if (!state.isLoaded) {
      return;
    }
    const userId = state.session?.user.id ?? null;
    if (previousUserId.current !== undefined && previousUserId.current !== userId) {
      queryClient.clear();
    }
    previousUserId.current = userId;
  }, [state, queryClient]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useUser(): { isLoaded: boolean; isSignedIn: boolean; user: StoreUser | null } {
  const { isLoaded, session } = useContext(AuthContext);
  return useMemo(() => {
    const user = session !== null ? toStoreUser(session.user) : null;
    return { isLoaded, isSignedIn: user !== null, user };
  }, [isLoaded, session]);
}

export function useClerk(): { signOut: (options?: { redirectUrl?: string }) => Promise<void> } {
  return {
    signOut: async (options) => {
      await supabase.auth.signOut();
      window.location.assign(options?.redirectUrl ?? "/");
    },
  };
}

/** Signs out a signed-in account the server does not recognise as a store administrator. */
export function AdminSessionGuard(): null {
  const { isLoaded, session } = useContext(AuthContext);
  const userId = session?.user.id ?? null;
  const token = session?.access_token ?? null;
  useEffect(() => {
    if (!isLoaded || token === null) {
      return;
    }
    let active = true;
    void fetch("/api/admin/access", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })
      .then(async (response) => {
        if (active && (response.status === 401 || response.status === 403)) {
          await supabase.auth.signOut();
          window.location.assign("/sign-in?not_admin=1");
        }
      })
      .catch(() => {
        // A temporary network failure must not sign out the administrator.
      });
    return () => {
      active = false;
    };
  }, [isLoaded, userId, token]);
  return null;
}

/** Downloads a private payment receipt with the administrator's session. */
export async function downloadPaymentProof(orderId: string, fileName: string): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token === undefined) {
    return;
  }
  const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/payment-proof`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) {
    return;
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
