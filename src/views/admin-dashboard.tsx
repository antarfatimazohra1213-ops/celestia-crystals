import { Clock, ShoppingBag, TrendingUp, Wallet, Star } from "lucide-react";
import { Link } from "@/lib/router-compat";
import AdminOrderNotifications from "@/components/admin-order-notifications";
import { AdminShell } from "@/components/admin/admin-shell";
import { useAdminOverview } from "@/lib/admin-client";
import { formatDZD, usePageMeta } from "@/lib/format";

const STATUS_LABEL = new Map([["pending", "Pending"], ["accepted", "Accepted"], ["rejected", "Rejected"], ["processing", "Processing"], ["completed", "Completed"]]);
const when = (iso: string): string => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

function Overview(): React.JSX.Element {
  const query = useAdminOverview();
  if (query.isLoading) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Loading statistics…</p>;
  }
  if (query.data === undefined) {
    return <p role="alert" className="soft-card rounded-3xl p-7 text-center text-sm">Statistics could not load. <button type="button" className="underline" onClick={() => void query.refetch()}>Try again</button></p>;
  }
  const d = query.data;
  const cards = [
    { label: "Total orders", value: String(d.totalOrders), Icon: ShoppingBag, href: "/admin/orders", id: "total" },
    { label: "Pending orders", value: String(d.byStatus.pending), Icon: Clock, href: "/admin/orders", id: "pending" },
    { label: "Completed sales", value: formatDZD(d.completedSalesDzd, "en"), Icon: TrendingUp, href: "/admin/orders", id: "sales" },
    { label: "Open order value", value: formatDZD(d.openValueDzd, "en"), Icon: Wallet, href: "/admin/orders", id: "open" },
    { label: "Orders in last 7 days", value: String(d.ordersLast7Days), Icon: ShoppingBag, href: "/admin/orders", id: "week" },
    { label: "Reviews awaiting approval", value: String(d.pendingReviews), Icon: Star, href: "/admin/reviews", id: "reviews" },
  ];
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, Icon, href, id }) => (
          <Link key={id} href={href} className="soft-card rounded-3xl p-5 transition hover:-translate-y-0.5" data-testid={`stat-${id}`}>
            <span className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Icon className="h-4 w-4 text-[hsl(var(--rose))]" />{label}</span>
            <span className="mt-2 block text-3xl font-bold text-[hsl(var(--wine))]">{value}</span>
          </Link>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Sales use the priced part of each order. Items with “price on request” are not counted.</p>

      <section className="soft-card mt-6 rounded-3xl p-5">
        <h2 className="text-xl">Orders by status</h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {Object.entries(d.byStatus).map(([status, n]) => (
            <div key={status} className="rounded-2xl bg-secondary/60 p-3 text-center">
              <p className="text-xs font-semibold text-muted-foreground">{STATUS_LABEL.get(status) ?? status}</p>
              <p className="mt-1 text-2xl font-bold text-[hsl(var(--wine))]">{n}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card rounded-3xl p-5">
          <h2 className="text-xl">Recent activity</h2>
          {d.activity.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No order activity yet.</p> : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {d.activity.map((a) => (
                <li key={`${a.reference}-${a.at}-${a.status}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2.5">
                  <span className="min-w-0"><span className="block truncate font-semibold">{a.reference}</span><span className="block truncate text-xs text-muted-foreground">{a.customer}</span></span>
                  <span className="text-end"><span className="block text-xs font-bold text-[hsl(var(--wine))]">{STATUS_LABEL.get(a.status) ?? a.status}</span><span className="block text-xs text-muted-foreground">{when(a.at)}</span></span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="soft-card rounded-3xl p-5">
          <h2 className="text-xl">Latest reviews</h2>
          {d.recentReviews.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No reviews yet.</p> : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {d.recentReviews.map((r) => (
                <li key={r.at} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2.5">
                  <span className="min-w-0 truncate">{"★".repeat(r.rating)} <span className="text-muted-foreground">{r.name ?? "Anonymous"}</span></span>
                  <span className="text-xs text-muted-foreground">{r.status} · {when(r.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <AdminOrderNotifications />
    </>
  );
}

export default function AdminDashboardPage(): React.JSX.Element {
  usePageMeta("Admin overview", "CELESTIA administrator dashboard.", "CELESTIA");
  return (
    <AdminShell title="Overview" subtitle="Orders, sales and recent activity across CELESTIA." next="/admin">
      <Overview />
    </AdminShell>
  );
}
