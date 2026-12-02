import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import AuthPage from "@/views/auth-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/forgot-password")({
  head: () => pageHead("Reset your password", "Celestia Store administrator access."),
  component: AuthRoute,
});

function AuthRoute(): ReactNode {
  return <AuthPage mode="forgot" />;
}
