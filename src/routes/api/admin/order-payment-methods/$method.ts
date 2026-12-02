import { createFileRoute } from "@tanstack/react-router";
import { UpdateAdminOrderPaymentMethodBody, UpdateAdminOrderPaymentMethodParams } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/admin/order-payment-methods/$method")({
  server: {
    handlers: {
      PUT: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const path = UpdateAdminOrderPaymentMethodParams.safeParse({ method: params.method });
        const body = UpdateAdminOrderPaymentMethodBody.safeParse(await s.readJson(request));
        if (!path.success || !body.success) {
          return s.errorResponse("invalid_payment_settings", 400);
        }
        if (path.data.method === "binance") {
          return s.errorResponse("payment_method_read_only", 403);
        }
        const { data, error } = await supabaseAdmin.from("customer_order_payment_settings").upsert({
          method: path.data.method,
          account_details: body.data.accountDetails.trim(),
          instructions: body.data.instructions.trim(),
          updated_by: admin.userId,
          updated_at: new Date().toISOString(),
        }, { onConflict: "method" }).select("*").single();
        if (error !== null) {
          return s.errorResponse("payment_settings_unavailable", 503);
        }
        return s.json({
          method: data.method, accountDetails: data.account_details, instructions: data.instructions,
          editable: true, updatedAt: data.updated_at,
        });
      },
    },
  },
});
