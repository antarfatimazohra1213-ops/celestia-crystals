import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/admin-orders";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/orders")({
  head: () => pageHead("Orders", "Manage Celestia customer orders."),
  component: Page,
});
