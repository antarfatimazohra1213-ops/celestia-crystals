import { createFileRoute } from "@tanstack/react-router";
import { MarkAdminOrderNotificationReadParams } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/admin/order-notifications/$id/read")({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const path = MarkAdminOrderNotificationReadParams.safeParse({ id: params.id });
        if (!path.success) {
          return s.errorResponse("invalid_notification", 400);
        }
        await supabaseAdmin.from("customer_order_notifications")
          .update({ read_at: new Date().toISOString() }).eq("id", path.data.id).is("read_at", null);
        const { data } = await supabaseAdmin.from("customer_order_notifications")
          .select("id, read_at").eq("id", path.data.id).maybeSingle();
        if (data === null || data.read_at === null) {
          return s.errorResponse("notification_not_found", 404);
        }
        return s.json({ id: data.id, readAt: data.read_at });
      },
    },
  },
});
