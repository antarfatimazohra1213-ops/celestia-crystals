import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/api/admin/reviews/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const status = z.enum(["pending", "approved", "rejected"]).safeParse(new URL(request.url).searchParams.get("status") ?? "pending");
        if (!status.success) {
          return s.errorResponse("invalid_status", 400);
        }
        const { data, error } = await supabaseAdmin.from("customer_reviews").select("*")
          .eq("status", status.data).order("created_at", { ascending: false }).limit(200);
        if (error !== null) {
          return s.errorResponse("reviews_unavailable", 503);
        }
        return s.json({
          reviews: data.map((r) => ({
            id: r.id, rating: r.rating, comment: r.comment, name: r.name, createdAt: r.created_at,
            orderReference: r.order_reference, status: r.status,
          })),
        });
      },
    },
  },
});
