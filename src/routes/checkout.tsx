import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/checkout";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/checkout")({
  head: () => pageHead("Checkout", "Send your Celestia top-up order and payment details."),
  component: Page,
});
