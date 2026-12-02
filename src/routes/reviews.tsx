import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/reviews";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/reviews")({
  head: () => pageHead("Customer reviews", "Approved reviews from Celestia Store customers."),
  component: Page,
});
