import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import GamePage from "@/views/game";
import { pageHead } from "@/lib/page-head";
import { getGame } from "@/data/catalog";

export const Route = createFileRoute("/game/$slug")({
  head: ({ params }) => {
    const game = getGame(params.slug);
    return game !== undefined
      ? pageHead(game.name, `Top up ${game.name} with Celestia Store in Algeria.`)
      : pageHead("Game not found", "This game is not available at Celestia Store.");
  },
  component: GameRoute,
});

function GameRoute(): ReactNode {
  const { slug } = Route.useParams();
  return <GamePage key={slug} />;
}
