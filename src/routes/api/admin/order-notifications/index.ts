import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/order-notifications/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const { count, error: countError } = await supabaseAdmin.from("customer_order_notifications")
          .select("id", { count: "exact", head: true }).is("read_at", null);
        const { data, error } = await supabaseAdmin.from("customer_order_notifications")
          .select("id, created_at, read_at, customer_orders(reference, customer_name, items, payment_method, requested_total_dzd)")
          .order("created_at", { ascending: false })
          .limit(100);
        if (error !== null || countError !== null) {
          return s.errorResponse("notifications_unavailable", 503);
        }
        return s.json({
          unreadCount: count ?? 0,
          notifications: data.flatMap((n) => {
            const order = n.customer_orders;
            if (order === null) {
              return [];
            }
            return [{
              id: n.id,
              reference: order.reference,
              customerName: order.customer_name,
              items: s.orderLines(order.items),
              paymentMethod: order.payment_method,
              requestedTotalDzd: order.requested_total_dzd,
              createdAt: n.created_at,
              readAt: n.read_at,
            }];
          }),
        });
      },
    },
  },
});
