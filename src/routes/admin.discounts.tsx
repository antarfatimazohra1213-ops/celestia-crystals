import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/admin-discounts";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/discounts")({
  head: () => pageHead("Discounts", "CELESTIA administrator dashboard."),
  component: Page,
});
