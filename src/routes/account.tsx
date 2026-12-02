import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/account";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/account")({
  head: () => pageHead("Your account", "Your Celestia account details."),
  component: Page,
});
