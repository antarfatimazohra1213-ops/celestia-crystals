import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/admin-products";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/products")({
  head: () => pageHead("Products & Prices", "CELESTIA administrator dashboard."),
  component: Page,
});
