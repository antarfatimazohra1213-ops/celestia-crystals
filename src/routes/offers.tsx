import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/offers";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/offers")({
  head: () => pageHead("Offers", "Current Celestia Store top-up offers."),
  component: Page,
});
