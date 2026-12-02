import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import AuthPage from "@/views/auth-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/sign-in")({
  head: () => pageHead("Administrator sign-in", "Celestia Store administrator access."),
  component: AuthRoute,
});

function AuthRoute(): ReactNode {
  return <AuthPage mode="sign-in" />;
}
