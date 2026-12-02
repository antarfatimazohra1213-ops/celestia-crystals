import { img } from "@/config";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import GamePage from "@/views/game";
import { pageHead } from "@/lib/page-head";
import { findGame, publicCatalogQuery } from "@/lib/catalog-live";

export const Route = createFileRoute("/game/$slug")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicCatalogQuery),
  head: ({ params, loaderData }) => {
    const game = loaderData === undefined ? undefined : findGame(loaderData.games, params.slug);
    return game === undefined
      ? pageHead("Game not found", "This game is not available at Celestia Store.")
      : img(game.image).startsWith("https://")
        ? ({ meta: [...pageHead(game.name, `Top up ${game.name} with Celestia Store in Algeria.`).meta, { property: "og:image", content: img(game.image) }, { name: "twitter:image", content: img(game.image) }] })
        : pageHead(game.name, `Top up ${game.name} with Celestia Store in Algeria.`);
  },
  component: GameRoute,
});

function GameRoute(): ReactNode {
  const { slug } = Route.useParams();
  return <GamePage key={slug} />;
}
