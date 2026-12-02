import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import OrderStatusPage from "@/views/order-status";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/order-status/$reference")({
  head: () => pageHead("Order status", "Follow the status of your Celestia order."),
  component: OrderStatusRoute,
});

function OrderStatusRoute(): ReactNode {
  const { reference } = Route.useParams();
  return <OrderStatusPage reference={reference} />;
}
