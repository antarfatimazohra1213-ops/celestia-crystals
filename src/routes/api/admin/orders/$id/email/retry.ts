import { createFileRoute } from "@tanstack/react-router";
import { RetryAdminOrderEmailBody, RetryAdminOrderEmailParams } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/admin/orders/$id/email/retry")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const path = RetryAdminOrderEmailParams.safeParse({ id: params.id });
        const body = RetryAdminOrderEmailBody.safeParse(await s.readJson(request));
        if (!path.success || !body.success) {
          return s.errorResponse("invalid_order", 400);
        }
        const { data: current } = await supabaseAdmin.from("customer_orders").select("*").eq("id", path.data.id).maybeSingle();
        if (current === null) {
          return s.errorResponse("order_not_found", 404);
        }
        const event = body.data.event;
        const emailStatus = event === "accepted" ? current.acceptance_email_status : current.completion_email_status;
        const reached = event === "accepted"
          ? current.status === "accepted" || current.status === "processing" || current.status === "completed"
          : current.status === "completed";
        if (!reached) {
          return s.errorResponse("order_status_not_reached", 409);
        }
        const attemptedAt = event === "accepted" ? current.acceptance_email_attempted_at : current.completion_email_attempted_at;
        const stale = emailStatus === "sending" && attemptedAt !== null && new Date(attemptedAt).getTime() < Date.now() - 10 * 60 * 1000;
        if (emailStatus === "sending" && !stale) {
          return s.errorResponse("order_email_already_sending", 409);
        }
        if (emailStatus === "sent" || emailStatus === "skipped" || emailStatus === "not_started") {
          return s.errorResponse("order_email_not_retryable", 409);
        }
        await s.processOrderEmail(current.id, event);
        const order = await s.adminOrderResponse(current.id);
        if (order === null) {
          return s.errorResponse("order_not_found", 404);
        }
        return s.json({ order });
      },
    },
  },
});
