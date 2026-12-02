import { createFileRoute } from "@tanstack/react-router";
import {
  RequestCustomerOrderProofUploadBody, RequestCustomerOrderProofUploadHeader, RequestCustomerOrderProofUploadParams,
} from "@/lib/api-zod/generated/api";

export const Route = createFileRoute("/api/orders/$reference/payment-proof/upload-url")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const path = RequestCustomerOrderProofUploadParams.safeParse({ reference: params.reference });
        const header = RequestCustomerOrderProofUploadHeader.safeParse({
          "X-Order-Access-Token": request.headers.get("X-Order-Access-Token") ?? "",
        });
        const body = RequestCustomerOrderProofUploadBody.safeParse(await s.readJson(request));
        if (!path.success || !header.success || !body.success) {
          return s.errorResponse("invalid_proof", 400);
        }
        const fileName = s.sanitizeProofFileName(body.data.name);
        if (fileName === "" || body.data.size > s.MAX_PROOF_BYTES || !s.proofMetadataIsValid(fileName, body.data.contentType)) {
          return s.errorResponse("invalid_proof", 400);
        }
        try {
          const order = await s.findOrderByToken(path.data.reference, header.data["X-Order-Access-Token"]);
          if (order === null) {
            return s.errorResponse("order_not_found", 404);
          }
          const { data: existing } = await supabaseAdmin.from("customer_order_proofs")
            .select("object_path, uploaded_at").eq("order_id", order.id).maybeSingle();
          if (existing !== null && existing.uploaded_at !== null) {
            return s.errorResponse("proof_already_uploaded", 409);
          }
          const objectPath = `orders/${order.id}/${crypto.randomUUID()}`;
          if (existing !== null) {
            await supabaseAdmin.storage.from(s.PROOF_BUCKET).remove([existing.object_path]);
          }
          const { data: signed, error } = await supabaseAdmin.storage.from(s.PROOF_BUCKET).createSignedUploadUrl(objectPath);
          if (error !== null) {
            return s.errorResponse("proof_storage_unavailable", 503);
          }
          const { error: saveError } = await supabaseAdmin.from("customer_order_proofs").upsert({
            order_id: order.id,
            object_path: objectPath,
            file_name: fileName,
            content_type: body.data.contentType,
            size_bytes: body.data.size,
            uploaded_at: null,
            created_at: new Date().toISOString(),
          }, { onConflict: "order_id" });
          if (saveError !== null) {
            return s.errorResponse("proof_storage_unavailable", 503);
          }
          return s.json({ uploadURL: signed.signedUrl, objectPath: `/objects/uploads/${objectPath.split("/").pop() ?? ""}` });
        } catch {
          return s.errorResponse("proof_storage_unavailable", 503);
        }
      },
    },
  },
});
