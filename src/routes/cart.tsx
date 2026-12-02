import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/cart";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/cart")({
  head: () => pageHead("Your cart", "Review the game top-ups in your Celestia cart."),
  component: Page,
});
