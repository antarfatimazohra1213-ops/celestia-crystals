import { createFileRoute } from "@tanstack/react-router";
import { GetCustomerOrderStatusHeader, GetCustomerOrderStatusParams } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/orders/$reference/status")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const path = GetCustomerOrderStatusParams.safeParse({ reference: params.reference });
        const header = GetCustomerOrderStatusHeader.safeParse({
          "X-Order-Access-Token": request.headers.get("X-Order-Access-Token") ?? "",
        });
        if (!path.success || !header.success) {
          return s.errorResponse("order_not_found", 404);
        }
        try {
          const order = await s.findOrderByToken(path.data.reference, header.data["X-Order-Access-Token"]);
          if (order === null) {
            return s.errorResponse("order_not_found", 404);
          }
          const histories = await s.loadHistories([order.id]);
          const proofs = await s.loadProofs([order.id]);
          const events = histories.get(order.id) ?? [];
          return s.json({
            reference: order.reference,
            createdAt: order.created_at,
            items: s.orderLines(order.items),
            knownSubtotalDzd: order.known_subtotal_dzd,
            requestedTotalDzd: order.requested_total_dzd,
            unpricedCount: order.unpriced_count,
            paymentMethod: order.payment_method,
            paymentTime: order.payment_time,
            status: order.status,
            rejectionReason: order.status === "rejected" ? order.rejection_reason : null,
            updatedAt: order.updated_at,
            hasPaymentProof: (proofs.get(order.id)?.uploaded_at ?? null) !== null,
            statusHistory: events.length > 0 ? events : [{ status: order.status, changedAt: order.updated_at }],
          });
        } catch {
          return s.errorResponse("orders_unavailable", 503);
        }
      },
    },
  },
});
