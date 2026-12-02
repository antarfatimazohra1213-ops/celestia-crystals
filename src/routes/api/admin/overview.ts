import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/overview")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { summarizeOrders } = await import("@/lib/admin-overview");
        const [orders, events, reviews, pendingReviews] = await Promise.all([
          supabaseAdmin.from("customer_orders").select("status, known_subtotal_dzd, created_at").order("created_at", { ascending: false }).limit(5000),
          supabaseAdmin.from("customer_order_status_events").select("status, changed_at, customer_orders(reference, customer_name)").order("changed_at", { ascending: false }).limit(12),
          supabaseAdmin.from("customer_reviews").select("rating, name, status, created_at").order("created_at", { ascending: false }).limit(6),
          supabaseAdmin.from("customer_reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
        ]);
        if (orders.error !== null || events.error !== null || reviews.error !== null || pendingReviews.error !== null) {
          return s.errorResponse("overview_unavailable", 503);
        }
        return s.json({
          ...summarizeOrders(orders.data, new Date()),
          pendingReviews: pendingReviews.count ?? 0,
          activity: events.data.map((e) => ({ status: e.status, at: e.changed_at, reference: e.customer_orders?.reference ?? "", customer: e.customer_orders?.customer_name ?? "" })),
          recentReviews: reviews.data.map((r) => ({ rating: r.rating, name: r.name, status: r.status, at: r.created_at })),
        });
      },
    },
  },
});
