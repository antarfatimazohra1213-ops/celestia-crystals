import { createFileRoute } from "@tanstack/react-router";
import { GetAdminOrdersQueryParams } from "@/lib/api-zod/generated/api";

const ADMIN_PAGE_SIZE = 50;

export const Route = createFileRoute("/api/admin/orders/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const query = GetAdminOrdersQueryParams.safeParse(Object.fromEntries(new URL(request.url).searchParams));
        if (!query.success) {
          return s.errorResponse("invalid_query", 400);
        }
        const { page, status } = query.data;
        const search = query.data.search?.trim() ?? "";
        const escaped = search.replaceAll(/[\\%_]/gu, String.raw`\$&`);
        try {
          const { count: total } = await supabaseAdmin.from("customer_orders").select("id", { count: "exact", head: true });
          let rowsQuery = supabaseAdmin.from("customer_orders").select("*", { count: "exact" });
          if (status !== undefined) {
            rowsQuery = rowsQuery.eq("status", status);
          }
          if (escaped !== "") {
            rowsQuery = rowsQuery.ilike("reference", `%${escaped}%`);
          }
          const offset = (page - 1) * ADMIN_PAGE_SIZE;
          const { data: rows, count: filtered, error } = await rowsQuery
            .order("created_at", { ascending: false })
            .range(offset, offset + ADMIN_PAGE_SIZE - 1);
          if (error !== null) {
            return s.errorResponse("orders_unavailable", 503);
          }
          const ids = rows.map((o) => o.id);
          const histories = await s.loadHistories(ids);
          const proofs = await s.loadProofs(ids);
          return s.json({
            totalOrders: total ?? 0,
            page,
            pageSize: ADMIN_PAGE_SIZE,
            totalPages: Math.max(1, Math.ceil((filtered ?? 0) / ADMIN_PAGE_SIZE)),
            orders: rows.map((order) => {
              const history = histories.get(order.id) ?? [];
              return s.responseAdminOrder(
                order,
                history.length > 0 ? history : [{ status: order.status, changedAt: order.updated_at }],
                proofs.get(order.id) ?? null,
              );
            }),
          });
        } catch {
          return s.errorResponse("orders_unavailable", 503);
        }
      },
    },
  },
});
