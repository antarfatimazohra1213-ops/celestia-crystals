import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UseQueryResult, UseMutationResult } from "@tanstack/react-query";
import { apiRequest, ApiError } from "@/lib/api-client/transport";
import { supabase } from "@/integrations/supabase/client";
import { PUBLIC_CATALOG_KEY } from "@/lib/catalog-live";
import type { AdminAction } from "@/lib/admin-schemas";

const CATEGORIES = ["moba", "rpg", "battle-royale", "romance", "sandbox", "action"] as const;
const gameRow = z.object({
  slug: z.string(), name: z.string(), name_ar: z.string(), category: z.string().transform((v) => CATEGORIES.find((c) => c === v) ?? "action"), image: z.string(),
  currency_en: z.string(), currency_ar: z.string(), tagline_en: z.string(), tagline_ar: z.string(),
  description_en: z.string(), description_ar: z.string(), featured: z.boolean(), popular: z.boolean(), available: z.boolean(), position: z.number(),
});
const packageRow = z.object({
  id: z.string(), game_slug: z.string(), amount: z.number().nullable(), name_en: z.string().nullable(), name_ar: z.string().nullable(),
  price_dzd: z.number().nullable(), available: z.boolean(), position: z.number(),
});
const discountRow = z.object({
  id: z.string(), package_id: z.string(), sale_price_dzd: z.number(), title_en: z.string(), title_ar: z.string(),
  detail_en: z.string(), detail_ar: z.string(), starts_at: z.string().nullable(), ends_at: z.string().nullable(), active: z.boolean(),
});
const contentRow = z.object({ key: z.string(), value_en: z.string(), value_ar: z.string(), visible: z.boolean() });
const bannerRow = z.object({
  id: z.string(), title_en: z.string(), title_ar: z.string(), destination: z.string().nullable(), image: z.string(),
  builtin_image: z.string().nullable(), active: z.boolean(), position: z.number(),
});
const settingsRow = z.object({
  storeName: z.string(), currency: z.string(), exchangeRates: z.record(z.string(), z.number()),
  whatsappNumber: z.string(), whatsappDisplay: z.string(), instagramUrl: z.string().nullable(),
  facebookUrl: z.string().nullable(), messengerUrl: z.string().nullable(), contactEmail: z.string().nullable(),
});
export const adminStoreSchema = z.object({
  games: z.array(gameRow), packages: z.array(packageRow), discounts: z.array(discountRow),
  content: z.array(contentRow), banners: z.array(bannerRow), settings: settingsRow,
});
export type AdminStore = z.infer<typeof adminStoreSchema>;
export type AdminGame = z.infer<typeof gameRow>;
export type AdminPackage = z.infer<typeof packageRow>;
export type AdminDiscount = z.infer<typeof discountRow>;
export type AdminBanner = z.infer<typeof bannerRow>;

export const ADMIN_STORE_KEY = ["admin-store"] as const;

export function useAdminStore(): UseQueryResult<AdminStore> {
  return useQuery({ queryKey: ADMIN_STORE_KEY, queryFn: () => apiRequest("/api/admin/store", adminStoreSchema) });
}

export function useAdminAction(): UseMutationResult<{ ok: boolean }, Error, AdminAction> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: AdminAction) => apiRequest("/api/admin/store", z.object({ ok: z.boolean() }), { method: "POST", body: JSON.stringify(action) }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_STORE_KEY }),
        queryClient.invalidateQueries({ queryKey: PUBLIC_CATALOG_KEY }),
      ]);
    },
  });
}

export function adminErrorMessage(error: Error | null): string {
  if (error === null) {
    return "";
  }
  const code = error instanceof ApiError ? error.data.error : "";
  const messages = new Map(Object.entries({
    slug_taken: "That web address (slug) is already used by another game.",
    id_taken: "That package ID is already used.",
    invalid_input: "Some fields are missing or invalid. Please check them and try again.",
    invalid_dates: "The end date must be after the start date.",
    invalid_destination: "The banner link must start with / (a page on this site) or https://.",
    invalid_image: "Please choose a JPG, PNG or WebP image under 5 MB.",
    forbidden: "This account is not allowed to manage CELESTIA.",
    unauthorized: "Your session ended. Please sign in again.",
  }));
  return messages.get(code) ?? "Something went wrong while saving. Please try again.";
}

export async function uploadAdminImage(file: File): Promise<{ objectPath: string; url: string }> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token ?? "";
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/admin/media", { method: "POST", body, headers: { Authorization: `Bearer ${token}` } });
  const json: unknown = await response.json();
  if (!response.ok) {
    const parsed = z.object({ error: z.string() }).safeParse(json);
    throw new ApiError(response.status, { error: parsed.success ? parsed.data.error : "upload_failed" });
  }
  return z.object({ objectPath: z.string(), url: z.string() }).parse(json);
}

export const overviewSchema = z.object({
  totalOrders: z.number(),
  byStatus: z.object({ pending: z.number(), accepted: z.number(), rejected: z.number(), processing: z.number(), completed: z.number() }),
  completedSalesDzd: z.number(), openValueDzd: z.number(), ordersLast7Days: z.number(), pendingReviews: z.number(),
  activity: z.array(z.object({ status: z.string(), at: z.string(), reference: z.string(), customer: z.string() })),
  recentReviews: z.array(z.object({ rating: z.number(), name: z.string().nullable(), status: z.string(), at: z.string() })),
});
export function useAdminOverview(): UseQueryResult<z.infer<typeof overviewSchema>> {
  return useQuery({ queryKey: ["admin-overview"], queryFn: () => apiRequest("/api/admin/overview", overviewSchema) });
}

export function useAdminAccess(enabled: boolean): UseQueryResult<{ authorized: boolean }> {
  return useQuery({ queryKey: ["admin-access"], queryFn: () => apiRequest("/api/admin/access", z.object({ authorized: z.boolean() })), enabled, retry: false });
}
