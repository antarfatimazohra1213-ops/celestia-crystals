import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/contact";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact", "Reach Celestia Store on WhatsApp, Instagram or Facebook."),
  component: Page,
});
