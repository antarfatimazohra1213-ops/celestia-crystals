import { createFileRoute } from "@tanstack/react-router";
import { GetAdminPushSubscriptionStatusBody } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/admin/push-notifications/subscription-status")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const body = GetAdminPushSubscriptionStatusBody.safeParse(await s.readJson(request));
        if (!body.success) {
          return s.errorResponse("invalid_push_endpoint", 400);
        }
        try {
          return s.json({ subscribed: await s.getAdminPushSubscriptionStatus(admin.userId, body.data.endpoint) });
        } catch {
          return s.errorResponse("push_subscription_unavailable", 503);
        }
      },
    },
  },
});
