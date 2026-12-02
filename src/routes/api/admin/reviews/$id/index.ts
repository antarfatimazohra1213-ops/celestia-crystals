import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/api/admin/reviews/$id/")({
  server: {
    handlers: {
      DELETE: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const id = z.uuid().safeParse(params.id);
        if (!id.success) {
          return s.errorResponse("invalid_id", 400);
        }
        const { data, error } = await supabaseAdmin.from("customer_reviews").delete()
          .eq("id", id.data).eq("status", "approved").select("id");
        if (error !== null) {
          return s.errorResponse("reviews_unavailable", 503);
        }
        if (data.length === 0) {
          return s.errorResponse("published_review_not_found", 404);
        }
        return s.json({ status: "deleted" });
      },
    },
  },
});
