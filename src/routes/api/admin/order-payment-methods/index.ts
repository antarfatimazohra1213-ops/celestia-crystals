import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/order-payment-methods/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        try {
          return s.json({ methods: await s.getPaymentSettings() });
        } catch {
          return s.errorResponse("payment_settings_unavailable", 503);
        }
      },
    },
  },
});
