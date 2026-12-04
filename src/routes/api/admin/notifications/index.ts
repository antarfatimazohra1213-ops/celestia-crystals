import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/notifications/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        try {
          const n = await import("@/lib/notifications.server");
          return s.json(await n.listAdminNotifications(), 200, { "Cache-Control": "private, no-store" });
        } catch {
          return s.errorResponse("notifications_unavailable", 503);
        }
      },
      POST: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const n = await import("@/lib/notifications.server");
        const body = n.adminReadSchema.safeParse(await s.readJson(request));
        if (!body.success) {
          return s.errorResponse("invalid_request", 400);
        }
        try {
          await n.markAdminNotificationsRead(body.data);
          return s.json({ ok: true });
        } catch {
          return s.errorResponse("notifications_unavailable", 503);
        }
      },
    },
  },
});
