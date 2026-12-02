import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/order-email-settings")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        return s.json({ enabled: s.isOrderEmailDeliveryEnabled() });
      },
    },
  },
});
