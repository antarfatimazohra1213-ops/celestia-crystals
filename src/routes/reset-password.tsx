import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import AuthPage from "@/views/auth-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Choose a new password", "Celestia Store administrator access."),
  component: AuthRoute,
});

function AuthRoute(): ReactNode {
  return <AuthPage mode="reset" />;
}
