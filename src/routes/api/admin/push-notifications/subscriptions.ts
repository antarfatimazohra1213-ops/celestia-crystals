import { createFileRoute } from "@tanstack/react-router";
import { DeleteAdminPushSubscriptionBody, SaveAdminPushSubscriptionBody } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/admin/push-notifications/subscriptions")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const body = SaveAdminPushSubscriptionBody.safeParse(await s.readJson(request));
        if (!body.success || !body.data.endpoint.startsWith("https://")) {
          return s.errorResponse("invalid_push_subscription", 400);
        }
        try {
          const agent = body.data.userAgent ?? request.headers.get("user-agent");
          await s.saveAdminPushSubscription(
            admin.userId,
            { endpoint: body.data.endpoint, keys: body.data.keys, expirationTime: body.data.expirationTime ?? null },
            agent !== undefined && agent !== null && agent !== "" ? agent : null,
          );
          return s.json({ subscribed: true });
        } catch {
          return s.errorResponse("push_subscription_unavailable", 503);
        }
      },
      DELETE: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const body = DeleteAdminPushSubscriptionBody.safeParse(await s.readJson(request));
        if (!body.success || !body.data.endpoint.startsWith("https://")) {
          return s.errorResponse("invalid_push_endpoint", 400);
        }
        try {
          await s.deleteAdminPushSubscription(admin.userId, body.data.endpoint);
          return s.json({ subscribed: false });
        } catch {
          return s.errorResponse("push_subscription_unavailable", 503);
        }
      },
    },
  },
});
