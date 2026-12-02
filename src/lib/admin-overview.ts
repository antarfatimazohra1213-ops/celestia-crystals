type OrderStat = { status: "pending" | "accepted" | "rejected" | "processing" | "completed"; known_subtotal_dzd: number; created_at: string };
export type OrderSummary = {
  totalOrders: number; byStatus: Record<OrderStat["status"], number>;
  completedSalesDzd: number; openValueDzd: number; ordersLast7Days: number;
};

/* Sales count completed orders only; accepted/processing orders are open value. Rejected orders count toward neither. */
export function summarizeOrders(rows: ReadonlyArray<OrderStat>, now: Date): OrderSummary {
  const byStatus = { pending: 0, accepted: 0, rejected: 0, processing: 0, completed: 0 };
  let completedSalesDzd = 0;
  let openValueDzd = 0;
  let ordersLast7Days = 0;
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  for (const r of rows) {
    byStatus[r.status] += 1;
    if (r.status === "completed") {
      completedSalesDzd += r.known_subtotal_dzd;
    } else if (r.status === "accepted" || r.status === "processing") {
      openValueDzd += r.known_subtotal_dzd;
    }
    if (new Date(r.created_at).getTime() >= weekAgo) {
      ordersLast7Days += 1;
    }
  }
  return { totalOrders: rows.length, byStatus, completedSalesDzd, openValueDzd, ordersLast7Days };
}
