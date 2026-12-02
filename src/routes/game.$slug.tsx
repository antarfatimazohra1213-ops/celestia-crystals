import { img } from "@/config";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import GamePage from "@/views/game";
import { pageHead } from "@/lib/page-head";
import { getGame } from "@/data/catalog";

export const Route = createFileRoute("/game/$slug")({
  head: ({ params }) => {
    const game = getGame(params.slug);
    return game === undefined
      ? pageHead("Game not found", "This game is not available at Celestia Store.")
      : ({ meta: [...pageHead(game.name, `Top up ${game.name} with Celestia Store in Algeria.`).meta, { property: "og:image", content: img(game.image) }, { name: "twitter:image", content: img(game.image) }] });
  },
  component: GameRoute,
});

function GameRoute(): ReactNode {
  const { slug } = Route.useParams();
  return <GamePage key={slug} />;
}
