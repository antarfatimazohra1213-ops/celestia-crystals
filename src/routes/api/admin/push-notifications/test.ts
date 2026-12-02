import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/push-notifications/test")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        try {
          const result = await s.sendAdminTestPush(admin.userId);
          if (result.pushServiceAccepted === 0) {
            return result.removedExpired > 0
              ? s.errorResponse("no_active_push_subscriptions", 409)
              : s.errorResponse("push_test_delivery_failed", 503);
          }
          return s.json({ pushServiceAccepted: result.pushServiceAccepted, removedExpired: result.removedExpired });
        } catch {
          return s.errorResponse("push_test_unavailable", 503);
        }
      },
    },
  },
});
