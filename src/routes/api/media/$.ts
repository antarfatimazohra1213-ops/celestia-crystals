import { createFileRoute } from "@tanstack/react-router";

/* Public read-only access to uploaded store artwork (product and banner images). */
export const Route = createFileRoute("/api/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { _splat: splat } = params;
        const path = splat ?? "";
        if (!/^media\/[0-9a-f-]{36}\.(jpg|png|webp)$/u.test(path)) {
          return new Response("Not found", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("store-media").download(path);
        if (error !== null) {
          return new Response("Not found", { status: 404 });
        }
        return new Response(data, {
          headers: { "Content-Type": data.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
        });
      },
    },
  },
});
