import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import AuthPage from "@/views/auth-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/sign-up")({
  head: () => pageHead("Set up a Celestia account", "Celestia Store administrator access."),
  component: AuthRoute,
});

function AuthRoute(): ReactNode {
  return <AuthPage mode="sign-up" />;
}
