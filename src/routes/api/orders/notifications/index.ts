import { createFileRoute } from "@tanstack/react-router";

/* Customers prove ownership with each order's private tracking token; nothing is returned for unknown tokens. */
export const Route = createFileRoute("/api/orders/notifications/")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const s = await import("@/lib/store.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const n = await import("@/lib/notifications.server");
        const raw = await s.readJson(request);
        const read = n.customerReadSchema.safeParse(raw);
        const list = n.customerOrdersSchema.safeParse(raw);
        if (!list.success) {
          return s.errorResponse("invalid_request", 400);
        }
        try {
          if (read.success) {
            await n.markCustomerNotificationsRead(read.data);
          }
          return s.json(await n.listCustomerNotifications(list.data.orders));
        } catch {
          return s.errorResponse("notifications_unavailable", 503);
        }
      },
    },
  },
});
