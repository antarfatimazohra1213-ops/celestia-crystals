import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "@/views/auth-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/recover-account")({
  head: () => pageHead("Restore your account", "Verify your email and set a new Celestia Store password."),
  component: RestoreAccount,
});
function RestoreAccount(): ReactNode {
  return <AuthPage mode="migrate" />;
}
