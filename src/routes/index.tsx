import { img } from "@/config";
import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/home";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    ...pageHead("Gaming top-ups in Algeria", "Celestia Store is an independent Algerian boutique for game top-up requests.").meta,
    { property: "og:image", content: img("genshin.jpg") },
    { name: "twitter:image", content: img("genshin.jpg") },
  ] }),
  component: Page,
});
