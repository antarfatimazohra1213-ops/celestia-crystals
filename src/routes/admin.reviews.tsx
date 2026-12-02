import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/admin-reviews";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/reviews")({
  head: () => pageHead("Reviews moderation", "Approve or reject Celestia customer reviews."),
  component: Page,
});
