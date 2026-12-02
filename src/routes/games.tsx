import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/games";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/games")({
  head: () => pageHead("All games", "Browse every game available for top-up requests at Celestia Store."),
  component: Page,
});
