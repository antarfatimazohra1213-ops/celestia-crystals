import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/store")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const { loadAdminStore } = await import("@/lib/admin-store.server");
        try {
          return s.json(await loadAdminStore());
        } catch {
          return s.errorResponse("store_unavailable", 503);
        }
      },
      POST: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        const { adminAction } = await import("@/lib/admin-schemas");
        const parsed = adminAction.safeParse(await s.readJson(request));
        if (!parsed.success) {
          return s.errorResponse("invalid_input", 400);
        }
        const { runAdminAction } = await import("@/lib/admin-store.server");
        const result = await runAdminAction(parsed.data, admin.userId);
        return result.ok ? s.json({ ok: true }) : s.errorResponse(result.code, result.status);
      },
    },
  },
});
