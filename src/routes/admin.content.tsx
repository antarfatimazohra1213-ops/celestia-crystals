import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/admin-content";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/content")({
  head: () => pageHead("Website content", "CELESTIA administrator dashboard."),
  component: Page,
});
