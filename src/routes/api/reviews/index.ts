import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const MAX_REVIEWS_PER_HOUR = 5;
const PUBLIC_REVIEW_LIMIT = 100;

const submitSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(1600),
  name: z.string().trim().max(80).optional().default(""),
  orderReference: z.string().trim().max(80).optional().default(""),
  website: z.string().max(0).optional().default(""),
}).strict();

export const Route = createFileRoute("/api/reviews/")({
  server: {
    handlers: {
      GET: async () => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: rows, error } = await supabaseAdmin.from("customer_reviews")
          .select("id, rating, comment, name, created_at")
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .limit(PUBLIC_REVIEW_LIMIT);
        const { data: ratings, error: aggError } = await supabaseAdmin.from("customer_reviews")
          .select("rating").eq("status", "approved");
        if (error !== null || aggError !== null) {
          return s.errorResponse("reviews_unavailable", 503);
        }
        const total = ratings.length;
        const average = total > 0 ? Math.round((ratings.reduce((sum, r) => sum + r.rating, 0) / total) * 10) / 10 : 0;
        return s.json({
          averageRating: average,
          totalApproved: total,
          reviews: rows.map((r) => ({ id: r.id, rating: r.rating, comment: r.comment, name: r.name, createdAt: r.created_at })),
        });
      },
      POST: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const parsed = submitSchema.safeParse(await s.readJson(request));
        if (!parsed.success) {
          return s.errorResponse("invalid_review", 400);
        }
        if (parsed.data.website !== "") {
          return s.json({ status: "pending" }, 202);
        }
        const secret = s.sessionSecret();
        if (secret === null) {
          return s.errorResponse("reviews_unavailable", 503);
        }
        const clientHash = s.clientFingerprint(request, secret);
        const normalized = [
          new Date().toISOString().slice(0, 10),
          String(parsed.data.rating),
          parsed.data.comment.toLocaleLowerCase("en").replaceAll(/\s+/gu, " "),
          parsed.data.name.toLocaleLowerCase("en"),
          parsed.data.orderReference.toLocaleLowerCase("en"),
        ].join("\u001F");
        const duplicateHash = s.hmac(secret, clientHash, "\u001F", normalized);
        const { data, error } = await supabaseAdmin.rpc("submit_customer_review", {
          _max_per_hour: MAX_REVIEWS_PER_HOUR,
          _review: {
            rating: parsed.data.rating,
            comment: parsed.data.comment,
            name: parsed.data.name,
            order_reference: parsed.data.orderReference,
            client_hash: clientHash,
            duplicate_hash: duplicateHash,
          },
        });
        if (error !== null) {
          return s.errorResponse("reviews_unavailable", 503);
        }
        if (data === "rate_limited") {
          return s.errorResponse("rate_limited", 429);
        }
        if (data === "duplicate") {
          return s.errorResponse("duplicate_review", 409);
        }
        return s.json({ status: "pending" }, 201);
      },
    },
  },
});
