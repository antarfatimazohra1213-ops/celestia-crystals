import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/faq";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/faq")({
  head: () => pageHead("FAQ", "Answers to common questions about Celestia top-ups."),
  component: Page,
});
