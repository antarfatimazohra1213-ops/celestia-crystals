import { createFileRoute } from "@tanstack/react-router";
import { UpdateAdminOrderStatusBody, UpdateAdminOrderStatusParams } from "@/lib/api-zod";

export const Route = createFileRoute("/api/admin/orders/$id/")({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (admin instanceof Response) {
          return admin;
        }
        const path = UpdateAdminOrderStatusParams.safeParse({ id: params.id });
        const body = UpdateAdminOrderStatusBody.safeParse(await s.readJson(request));
        if (!path.success || !body.success) {
          return s.errorResponse("invalid_order_update", 400);
        }
        const setReason = body.data.rejectionReason !== undefined;
        const { data, error } = await supabaseAdmin.rpc("admin_update_order_status", {
          _order_id: path.data.id,
          _status: body.data.status,
          _set_reason: setReason,
          _reason: body.data.rejectionReason ?? "",
          _actor: admin.userId,
        });
        if (error !== null || data === null || typeof data !== "object" || Array.isArray(data)) {
          return s.errorResponse("orders_unavailable", 503);
        }
        if (data["kind"] === "not_found") {
          return s.errorResponse("order_not_found", 404);
        }
        if (data["to_accepted"] === true) {
          await s.processOrderEmail(path.data.id, "accepted").catch(() => undefined);
        }
        if (data["to_completed"] === true) {
          await s.processOrderEmail(path.data.id, "completed").catch(() => undefined);
        }
        const order = await s.adminOrderResponse(path.data.id);
        if (order === null) {
          return s.errorResponse("order_not_found", 404);
        }
        return s.json({ order });
      },
    },
  },
});
