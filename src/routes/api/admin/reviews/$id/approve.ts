import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/api/admin/reviews/$id/approve")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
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
        const { data, error } = await supabaseAdmin.from("customer_reviews")
          .update({ status: "approved", moderated_at: new Date().toISOString() })
          .eq("id", id.data).neq("status", "approved").select("id");
        if (error !== null) {
          return s.errorResponse("reviews_unavailable", 503);
        }
        if (data.length === 0) {
          return s.errorResponse("review_not_found", 404);
        }
        return s.json({ status: "approved" });
      },
    },
  },
});
