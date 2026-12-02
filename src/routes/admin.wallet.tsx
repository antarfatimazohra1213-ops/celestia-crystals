import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/wallet")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
