import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/orders/summary")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const { count, error } = await supabaseAdmin.from("customer_orders").select("id", { count: "exact", head: true });
        if (error !== null) {
          return s.errorResponse("orders_unavailable", 503);
        }
        return s.json({ totalOrders: count ?? 0 });
      },
    },
  },
});
