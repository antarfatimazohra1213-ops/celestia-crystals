import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/order-payment-methods")({
  server: {
    handlers: {
      GET: async () => {
        const s = await import("@/lib/store.server");
        try {
          return s.json({ methods: await s.getPaymentSettings() });
        } catch {
          return s.errorResponse("payment_settings_unavailable", 503);
        }
      },
    },
  },
});
