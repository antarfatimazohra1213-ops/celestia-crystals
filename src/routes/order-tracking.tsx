import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/order-tracking";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/order-tracking")({
  head: () => pageHead("Order tracking", "Find and follow your Celestia top-up orders."),
  component: Page,
});
