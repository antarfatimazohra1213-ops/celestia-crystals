import { z } from "zod";
import { apiRequest } from "@/lib/api-client/transport";

const reviewStatus = z.enum(["pending", "approved", "rejected"]);
const publicReview = z.object({ id: z.string(), rating: z.number(), comment: z.string(), name: z.string().nullable(), createdAt: z.string() });
const adminReview = publicReview.extend({ orderReference: z.string().nullable(), status: reviewStatus });
const publicReviews = z.object({ averageRating: z.number(), totalApproved: z.number(), reviews: z.array(publicReview) });
export type ReviewStatus = z.output<typeof reviewStatus>;
export type PublicReview = z.output<typeof publicReview>;
export type AdminReview = z.output<typeof adminReview>;
export type PublicReviewsResponse = z.output<typeof publicReviews>;
type ReviewInput = { rating: number; comment: string; name: string; website: string };

export function getPublicReviews(): Promise<PublicReviewsResponse> {
  return apiRequest("/api/reviews", publicReviews);
}
export function submitCustomerReview(input: ReviewInput): Promise<{ status: "pending" }> {
  return apiRequest("/api/reviews", z.object({ status: z.literal("pending") }), { method: "POST", body: JSON.stringify(input) });
}
export function getAdminReviews(status: ReviewStatus): Promise<{ reviews: Array<AdminReview> }> {
  return apiRequest(`/api/admin/reviews?status=${encodeURIComponent(status)}`, z.object({ reviews: z.array(adminReview) }));
}
export function moderateReview(id: string, action: "approve" | "reject"): Promise<{ status: ReviewStatus }> {
  return apiRequest(`/api/admin/reviews/${id}/${action}`, z.object({ status: reviewStatus }), { method: "POST" });
}
export function deletePublishedReview(id: string): Promise<{ status: "deleted" }> {
  return apiRequest(`/api/admin/reviews/${id}`, z.object({ status: z.literal("deleted") }), { method: "DELETE" });
}
