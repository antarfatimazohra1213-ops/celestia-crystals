import { supabase } from "@/integrations/supabase/client";

export type ReviewStatus = "pending" | "approved" | "rejected";

export type PublicReview = {
  id: string;
  rating: number;
  comment: string;
  name: string | null;
  createdAt: string;
};

export type AdminReview = PublicReview & {
  orderReference: string | null;
  status: ReviewStatus;
};

export type PublicReviewsResponse = {
  averageRating: number;
  totalApproved: number;
  reviews: PublicReview[];
};

async function jsonRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  const response = await fetch(path, {
    credentials: "same-origin",
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = typeof data.error === "string" ? data.error : "request_failed";
    throw new Error(code);
  }
  return data as T;
}

export function getPublicReviews() {
  return jsonRequest<PublicReviewsResponse>("/api/reviews", { cache: "no-store" });
}

export function submitCustomerReview(input: {
  rating: number;
  comment: string;
  name: string;
  website: string;
}) {
  return jsonRequest<{ status: "pending" }>("/api/reviews", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getAdminReviews(status: ReviewStatus) {
  return jsonRequest<{ reviews: AdminReview[] }>(
    `/api/admin/reviews?status=${encodeURIComponent(status)}`,
  );
}

export function moderateReview(id: string, action: "approve" | "reject") {
  return jsonRequest<{ status: ReviewStatus }>(`/api/admin/reviews/${id}/${action}`, {
    method: "POST",
  });
}

export function deletePublishedReview(id: string) {
  return jsonRequest<{ status: "deleted" }>(`/api/admin/reviews/${id}`, {
    method: "DELETE",
  });
}
