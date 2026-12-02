import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/admin-dashboard";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/")({
  head: () => pageHead("Website management", "Celestia administrator dashboard."),
  component: Page,
});
