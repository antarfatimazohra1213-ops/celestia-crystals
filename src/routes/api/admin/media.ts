import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/media")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const s = await import("@/lib/store.server");
        const admin = await s.requireAdmin(request);
        if (!admin.authorized) {
          return admin.response;
        }
        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return s.errorResponse("invalid_image", 400);
        }
        const file = form.get("file");
        if (!(file instanceof File)) {
          return s.errorResponse("invalid_image", 400);
        }
        const { uploadMedia } = await import("@/lib/admin-store.server");
        const result = await uploadMedia(file);
        return result.ok
          ? s.json({ objectPath: result.objectPath, url: `/api/media/${result.objectPath}` })
          : s.errorResponse(result.code, 400);
      },
    },
  },
});
