import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/push-notifications/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        try {
          return s.json(await s.getAdminPushSettings(admin.userId));
        } catch {
          return s.errorResponse("push_configuration_unavailable", 503);
        }
      },
    },
  },
});
