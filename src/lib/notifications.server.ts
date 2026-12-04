import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { findOrderByToken, orderLines } from "@/lib/store.server";
import type { Json } from "@/integrations/supabase/types";

const MAX_ORDERS = 30;
export const customerOrdersSchema = z.object({
  orders: z.array(z.object({
    reference: z.string().regex(/^CEL-[A-F0-9]{16,20}$/u),
    token: z.string().regex(/^[A-Za-z0-9_-]{40,64}$/u),
  })).max(MAX_ORDERS),
});
export const customerReadSchema = customerOrdersSchema.extend({ ids: z.array(z.uuid()).max(200) });
export const adminReadSchema = z.object({
  category: z.enum(["orders", "site"]),
  ids: z.array(z.uuid()).max(200).optional(),
});

/* Only orders whose private tracking token matches are returned, so a browser can never read another customer's notifications. */
async function verifiedOrders(orders: z.infer<typeof customerOrdersSchema>["orders"]): Promise<Map<string, { reference: string; token: string; rejectionReason: string | null; status: string }>> {
  const map = new Map<string, { reference: string; token: string; rejectionReason: string | null; status: string }>();
  for (const entry of orders) {
    const row = await findOrderByToken(entry.reference, entry.token);
    if (row !== null) {
      map.set(row.id, { reference: row.reference, token: entry.token, rejectionReason: row.rejection_reason, status: row.status });
    }
  }
  return map;
}

export async function listCustomerNotifications(orders: z.infer<typeof customerOrdersSchema>["orders"]): Promise<Json> {
  const verified = await verifiedOrders(orders);
  if (verified.size === 0) {
    return { unreadCount: 0, notifications: [] };
  }
  const { data, error } = await supabaseAdmin.from("customer_status_notifications")
    .select("id, order_id, status, read_at, created_at").in("order_id", [...verified.keys()])
    .order("created_at", { ascending: false }).limit(200);
  if (error !== null) {
    throw new Error("notifications_unavailable");
  }
  const notifications = data.flatMap((n) => {
    const order = verified.get(n.order_id);
    if (order === undefined) {
      return [];
    }
    return [{
      id: n.id, reference: order.reference, token: order.token, status: n.status, currentStatus: order.status,
      rejectionReason: n.status === "rejected" ? order.rejectionReason : null, createdAt: n.created_at, readAt: n.read_at,
    }];
  });
  return { unreadCount: notifications.filter((n) => n.readAt === null).length, notifications };
}

export async function markCustomerNotificationsRead(input: z.infer<typeof customerReadSchema>): Promise<void> {
  const verified = await verifiedOrders(input.orders);
  if (verified.size === 0 || input.ids.length === 0) {
    return;
  }
  const { error } = await supabaseAdmin.from("customer_status_notifications").update({ read_at: new Date().toISOString() })
    .in("order_id", [...verified.keys()]).in("id", input.ids).is("read_at", null);
  if (error !== null) {
    throw new Error("notifications_unavailable");
  }
}

export async function listAdminNotifications(): Promise<Json> {
  const [orderCount, orderRows, siteCount, siteRows] = await Promise.all([
    supabaseAdmin.from("customer_order_notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    supabaseAdmin.from("customer_order_notifications")
      .select("id, created_at, read_at, customer_orders(reference, customer_name, items, requested_total_dzd, status)")
      .order("created_at", { ascending: false }).limit(150),
    supabaseAdmin.from("admin_site_notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    supabaseAdmin.from("admin_site_notifications").select("id, kind, title_en, link, read_at, created_at")
      .order("created_at", { ascending: false }).limit(150),
  ]);
  if (orderCount.error !== null || orderRows.error !== null || siteCount.error !== null || siteRows.error !== null) {
    throw new Error("notifications_unavailable");
  }
  return {
    orders: {
      unreadCount: orderCount.count ?? 0,
      items: orderRows.data.flatMap((n) => {
        const order = n.customer_orders;
        if (order === null) {
          return [];
        }
        const lines = orderLines(order.items);
        return [{
          id: n.id, reference: order.reference, customerName: order.customer_name, status: order.status,
          summary: lines.map((l) => `${l.gameName} · ${l.itemLabel} × ${l.quantity}`).join(" | "),
          requestedTotalDzd: order.requested_total_dzd, createdAt: n.created_at, readAt: n.read_at,
        }];
      }),
    },
    site: {
      unreadCount: siteCount.count ?? 0,
      items: siteRows.data.map((n) => ({ id: n.id, kind: n.kind, title: n.title_en, link: n.link, createdAt: n.created_at, readAt: n.read_at })),
    },
  };
}

export async function markAdminNotificationsRead(input: z.infer<typeof adminReadSchema>): Promise<void> {
  const table = input.category === "orders" ? "customer_order_notifications" : "admin_site_notifications";
  let query = supabaseAdmin.from(table).update({ read_at: new Date().toISOString() }).is("read_at", null);
  if (input.ids !== undefined) {
    query = query.in("id", input.ids);
  }
  const { error } = await query;
  if (error !== null) {
    throw new Error("notifications_unavailable");
  }
}
