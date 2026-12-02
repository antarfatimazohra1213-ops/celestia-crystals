import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/home";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  head: () => pageHead("Gaming top-ups in Algeria", "Celestia Store is an independent Algerian boutique for game top-up requests."),
  component: Page,
});
