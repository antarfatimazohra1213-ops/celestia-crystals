import { createFileRoute } from "@tanstack/react-router";
import { CompleteCustomerOrderProofUploadHeader, CompleteCustomerOrderProofUploadParams } from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/orders/$reference/payment-proof/complete")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const path = CompleteCustomerOrderProofUploadParams.safeParse({ reference: params.reference });
        const header = CompleteCustomerOrderProofUploadHeader.safeParse({
          "X-Order-Access-Token": request.headers.get("X-Order-Access-Token") ?? "",
        });
        if (!path.success || !header.success) {
          return s.errorResponse("order_not_found", 404);
        }
        try {
          const order = await s.findOrderByToken(path.data.reference, header.data["X-Order-Access-Token"]);
          if (order === null) {
            return s.errorResponse("proof_not_found", 404);
          }
          const { data: proof } = await supabaseAdmin.from("customer_order_proofs").select("*").eq("order_id", order.id).maybeSingle();
          if (proof === null) {
            return s.errorResponse("proof_not_found", 404);
          }
          const summary = { uploaded: true, fileName: proof.file_name, contentType: proof.content_type, sizeBytes: proof.size_bytes };
          if (proof.uploaded_at !== null) {
            return s.json(summary);
          }
          const bucket = supabaseAdmin.storage.from(s.PROOF_BUCKET);
          const { data: file, error } = await bucket.download(proof.object_path);
          if (error !== null) {
            return s.errorResponse("proof_not_found", 404);
          }
          if (file.size !== proof.size_bytes || file.size > s.MAX_PROOF_BYTES) {
            await bucket.remove([proof.object_path]);
            return s.errorResponse("invalid_proof_size", file.size > s.MAX_PROOF_BYTES ? 413 : 400);
          }
          const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
          if (!s.isPaymentProofContentValid(proof.content_type, head)) {
            await bucket.remove([proof.object_path]);
            return s.errorResponse("unsupported_proof_content", 415);
          }
          const uploadedAt = new Date().toISOString();
          await supabaseAdmin.from("customer_order_proofs").update({ uploaded_at: uploadedAt }).eq("id", proof.id).is("uploaded_at", null);
          return s.json({ ...summary, uploadedAt });
        } catch {
          return s.errorResponse("proof_storage_unavailable", 503);
        }
      },
    },
  },
});
