import type { ReactNode } from "react";
import { LayoutDashboard, Package, ShoppingBag, Star, Image, BadgePercent, Settings, LogOut } from "lucide-react";
import { Link, useLocation } from "@/lib/router-compat";
import { useClerk, useUser } from "@/lib/auth";
import { ApiError } from "@/lib/api-client/transport";
import { useAdminAccess } from "@/lib/admin-client";

const NAV = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/products", label: "Products & Prices", Icon: Package },
  { href: "/admin/orders", label: "Orders", Icon: ShoppingBag },
  { href: "/admin/reviews", label: "Reviews", Icon: Star },
  { href: "/admin/content", label: "Website Content", Icon: Image },
  { href: "/admin/discounts", label: "Discounts", Icon: BadgePercent },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
] as const;

/* Section tabs shared by every CELESTIA admin page. */
export function AdminNav(): React.JSX.Element {
  const [location] = useLocation();
  const { signOut } = useClerk();
  return (
    <nav aria-label="Admin sections" className="mb-8 rounded-[1.6rem] border border-border bg-card/80 p-2 shadow-sm" data-testid="admin-nav">
      <div className="flex items-center gap-1 overflow-x-auto">
        <span className="hidden shrink-0 px-3 font-serif text-lg text-[hsl(var(--wine))] md:inline">CELESTIA</span>
        {NAV.map(({ href, label, Icon }) => {
          const active = href === "/admin" ? location === "/admin" || location === "/admin/" : location.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition ${active ? "bg-primary text-[hsl(var(--primary-foreground))]" : "text-[hsl(var(--wine))] hover:bg-secondary"}`}>
              <Icon className="h-4 w-4" />{label}
            </Link>
          );
        })}
        <button type="button" onClick={() => void signOut({ redirectUrl: "/" })}
          className="ms-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold text-muted-foreground hover:bg-secondary">
          <LogOut className="h-4 w-4" />Sign out
        </button>
      </div>
    </nav>
  );
}

/* Renders children only for the signed-in CELESTIA admin; the server checks the role again on every request. */
export function AdminShell({ title, subtitle, next, children }: { title: string; subtitle: string; next: string; children: ReactNode }): React.JSX.Element {
  const { isLoaded, user } = useUser();
  const access = useAdminAccess(isLoaded && user !== null);
  let body: ReactNode;
  if (!isLoaded || (user !== null && access.isLoading)) {
    body = <p className="py-16 text-center text-sm text-muted-foreground">Loading…</p>;
  } else if (user === null) {
    body = (
      <section className="soft-card mx-auto max-w-xl rounded-[1.8rem] p-8 text-center">
        <p className="text-sm text-muted-foreground">Please sign in with the CELESTIA admin account.</p>
        <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className="btn-rose mt-5 inline-flex rounded-full px-6 py-3 text-sm font-bold">Sign in</Link>
      </section>
    );
  } else if (access.error === null) {
    body = (
      <>
        <AdminNav />
        {children}
      </>
    );
  } else {
    const forbidden = access.error instanceof ApiError && access.error.status === 403;
    body = (
      <div role="alert" className="soft-card rounded-3xl p-7 text-center text-sm text-[hsl(var(--wine))]">
        {forbidden ? "This account is not allowed to manage CELESTIA." : "The dashboard could not load. Please try again."}
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <header className="mb-6">
        <p className="eyebrow">CELESTIA admin</p>
        <h1 className="mt-2 text-4xl text-[hsl(var(--wine))] sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{subtitle}</p>
      </header>
      {body}
    </div>
  );
}

export const fieldCls = "h-11 w-full rounded-xl border border-input bg-card px-3 text-base md:text-sm";
export const areaCls = "w-full rounded-xl border border-input bg-card px-3 py-2 text-base md:text-sm";
export const labelCls = "flex flex-col gap-1 text-xs font-bold text-[hsl(var(--wine))]";

export function Field({ label, children }: { label: string; children: ReactNode }): React.JSX.Element {
  return <label className={labelCls}><span>{label}</span>{children}</label>;
}
