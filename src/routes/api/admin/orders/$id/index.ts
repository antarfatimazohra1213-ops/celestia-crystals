import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";
import { UpdateAdminOrderStatusBody, UpdateAdminOrderStatusParams } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/admin/orders/$id/")({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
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
        const result = z.object({ kind: z.string(), to_accepted: z.boolean().optional(), to_completed: z.boolean().optional() }).safeParse(data);
        if (error !== null || !result.success) {
          return s.errorResponse("orders_unavailable", 503);
        }
        if (result.data.kind === "not_found") {
          return s.errorResponse("order_not_found", 404);
        }
        if (result.data.to_accepted === true) {
          await s.processOrderEmail(path.data.id, "accepted").catch(() => {});
        }
        if (result.data.to_completed === true) {
          await s.processOrderEmail(path.data.id, "completed").catch(() => {});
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
