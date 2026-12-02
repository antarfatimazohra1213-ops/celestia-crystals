import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";
import { CreateCustomerOrderBody } from "@/lib/api-zod/generated/api";
import { inputHasConsistentEstimate, SECRET_LIKE_INPUT } from "@/lib/order-rules";

const MAX_ORDER_REQUESTS_PER_HOUR = 10;

export const Route = createFileRoute("/api/orders/")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const {
          clientFingerprint, errorResponse, hashToken, json, makeReference, newTrackingToken, readJson, sameOrigin, sessionSecret,
          sendAdminNewOrderPush, orderLines,
        } = await import("@/lib/store.server");
        if (!sameOrigin(request)) {
          return errorResponse("forbidden", 403);
        }
        const parsed = CreateCustomerOrderBody.safeParse(await readJson(request));
        if (!parsed.success) {
          return errorResponse("invalid_order", 400);
        }
        if (parsed.data.website !== "") {
          return json({ status: "pending" }, 202);
        }
        const secret = sessionSecret();
        if (secret === null) {
          return errorResponse("orders_unavailable", 503);
        }
        const input = parsed.data;
        const customerName = input.customerName.trim();
        const customerPhone = input.customerPhone.trim();
        const customerEmail = input.customerEmail?.trim() ?? "";
        const phoneDigits = customerPhone.replaceAll(/\D/gu, "");
        const note = input.note.trim();
        const invalidName = customerName.length < 2 || customerName.length > 80 || SECRET_LIKE_INPUT.test(customerName);
        const invalidPhone = customerPhone.length > 0
          && (phoneDigits.length < 8 || phoneDigits.length > 15 || !/^\+?[0-9 ()-]{8,24}$/u.test(customerPhone));
        const invalidEmail = customerEmail.length > 254
          || (customerEmail.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(customerEmail));
        if (invalidName || invalidPhone || invalidEmail || SECRET_LIKE_INPUT.test(note) || !inputHasConsistentEstimate(input)) {
          return errorResponse("invalid_order", 400);
        }

        const trackingToken = newTrackingToken();
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.rpc("create_customer_order", {
          _max_per_hour: MAX_ORDER_REQUESTS_PER_HOUR,
          _order: {
            reference: makeReference(),
            customer_name: customerName,
            customer_phone: customerPhone,
            customer_email: customerEmail,
            customer_language: input.customerLanguage ?? "en",
            items: input.items,
            known_subtotal_dzd: input.knownSubtotalDzd,
            requested_total_dzd: input.requestedTotalDzd,
            unpriced_count: input.unpricedCount,
            payment_method: input.paymentMethod,
            payment_time: input.paymentTime,
            note,
            tracking_token_hash: hashToken(trackingToken),
            client_hash: clientFingerprint(request, secret),
          },
        });
        const result = z.object({ limited: z.boolean(), id: z.string().optional(), reference: z.string().optional() }).safeParse(data);
        if (error !== null || !result.success) {
          return errorResponse("orders_unavailable", 503);
        }
        if (result.data.limited) {
          return errorResponse("too_many_orders", 429);
        }
        const id = result.data.id;
        const reference = result.data.reference;
        if (id === undefined || reference === undefined) {
          return errorResponse("orders_unavailable", 503);
        }
        try {
          await sendAdminNewOrderPush({ id, reference, customerName, items: orderLines(input.items) });
        } catch {
          // Push alerts are best effort; the order is already saved.
        }
        return json({ id, reference, status: "pending", trackingToken }, 201);
      },
    },
  },
});
