import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/admin-settings";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/settings")({
  head: () => pageHead("Store settings", "CELESTIA administrator dashboard."),
  component: Page,
});
