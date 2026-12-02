import { createFileRoute } from "@tanstack/react-router";
import { DownloadAdminOrderPaymentProofParams } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/admin/orders/$id/payment-proof")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const path = DownloadAdminOrderPaymentProofParams.safeParse({ id: params.id });
        if (!path.success) {
          return s.errorResponse("proof_not_found", 404);
        }
        const { data: proof } = await supabaseAdmin.from("customer_order_proofs").select("*").eq("order_id", path.data.id).maybeSingle();
        if (proof === null || proof.uploaded_at === null) {
          return s.errorResponse("proof_not_found", 404);
        }
        const { data: file, error } = await supabaseAdmin.storage.from(s.PROOF_BUCKET).download(proof.object_path);
        if (error !== null) {
          return s.errorResponse("proof_unavailable", 503);
        }
        return new Response(file.stream(), {
          headers: {
            "Content-Type": proof.content_type,
            "Content-Length": String(file.size),
            "Content-Disposition": `attachment; filename="payment-receipt"; filename*=UTF-8''${encodeURIComponent(proof.file_name)}`,
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; sandbox",
            "Cache-Control": "private, no-store, max-age=0",
          },
        });
      },
    },
  },
});
