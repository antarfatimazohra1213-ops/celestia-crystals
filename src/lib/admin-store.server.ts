import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { bannerTarget } from "@/components/banners/banner-utils";
import { ensureCatalogSeeded, loadBanners, loadSettings } from "@/lib/catalog.server";
import type { AdminAction } from "@/lib/admin-schemas";
import type { Json } from "@/integrations/supabase/types";

export type ActionResult = { ok: true } | { ok: false; code: string; status: number };
const fail = (code: string, status = 400): ActionResult => ({ ok: false, code, status });
const blankToNull = (v: string | null): string | null => (v === null || v.trim() === "" ? null : v.trim());

export async function loadAdminStore(): Promise<Json> {
  await ensureCatalogSeeded();
  const [games, packages, discounts, content, banners, settings] = await Promise.all([
    supabaseAdmin.from("catalog_games").select("*").order("position").order("name"),
    supabaseAdmin.from("catalog_packages").select("*").order("position"),
    supabaseAdmin.from("catalog_discounts").select("*").order("created_at", { ascending: false }),
    supabaseAdmin.from("site_content").select("*").order("key"),
    loadBanners(false),
    loadSettings(),
  ]);
  if (games.error !== null || packages.error !== null || discounts.error !== null || content.error !== null) {
    throw new Error("store_unavailable");
  }
  return {
    games: games.data, packages: packages.data, discounts: discounts.data, content: content.data,
    banners: banners.map((b) => ({ id: b.id, title_en: b.titleEn, title_ar: b.titleAr, destination: b.destination, image: b.image, builtin_image: b.builtinImage, active: b.active, position: b.position })),
    settings: { ...settings },
  };
}

type BannerWrite = { title_en: string; title_ar: string; destination: string | null; builtin_image: string | null; active: boolean; position: number; updated_at: string; image_id?: string | null };

export async function runAdminAction(input: AdminAction, adminUserId: string): Promise<ActionResult> {
  const now = new Date().toISOString();
  switch (input.action) {
    case "saveGame": {
      const row = { ...input.game, updated_at: now };
      const { error } = input.originalSlug === null
        ? await supabaseAdmin.from("catalog_games").insert(row)
        : await supabaseAdmin.from("catalog_games").update(row).eq("slug", input.originalSlug);
      return error === null ? { ok: true } : fail(error.code === "23505" ? "slug_taken" : "save_failed", error.code === "23505" ? 409 : 503);
    }
    case "deleteGame": {
      const { error } = await supabaseAdmin.from("catalog_games").delete().eq("slug", input.slug);
      return error === null ? { ok: true } : fail("delete_failed", 503);
    }
    case "savePackage": {
      const row = { ...input.pkg, name_en: blankToNull(input.pkg.name_en), name_ar: blankToNull(input.pkg.name_ar), updated_at: now };
      const { error } = input.originalId === null
        ? await supabaseAdmin.from("catalog_packages").insert(row)
        : await supabaseAdmin.from("catalog_packages").update(row).eq("id", input.originalId);
      return error === null ? { ok: true } : fail(error.code === "23505" ? "id_taken" : error.code === "23503" ? "unknown_game" : "save_failed", error.code === "23505" ? 409 : 400);
    }
    case "deletePackage": {
      const { error } = await supabaseAdmin.from("catalog_packages").delete().eq("id", input.id);
      return error === null ? { ok: true } : fail("delete_failed", 503);
    }
    case "saveDiscount": {
      const d = input.discount;
      const row = { ...d, starts_at: blankToNull(d.starts_at), ends_at: blankToNull(d.ends_at), updated_at: now };
      if (row.starts_at !== null && row.ends_at !== null && new Date(row.ends_at) <= new Date(row.starts_at)) {
        return fail("invalid_dates");
      }
      const { error } = input.id === null
        ? await supabaseAdmin.from("catalog_discounts").insert(row)
        : await supabaseAdmin.from("catalog_discounts").update(row).eq("id", input.id);
      return error === null ? { ok: true } : fail(error.code === "23503" ? "unknown_package" : "save_failed");
    }
    case "deleteDiscount": {
      const { error } = await supabaseAdmin.from("catalog_discounts").delete().eq("id", input.id);
      return error === null ? { ok: true } : fail("delete_failed", 503);
    }
    case "saveContent": {
      const { error } = await supabaseAdmin.from("site_content").upsert(input.items.map((i) => ({ ...i, updated_at: now })), { onConflict: "key" });
      return error === null ? { ok: true } : fail("save_failed", 503);
    }
    case "saveBanner": {
      const b = input.banner;
      const destination = blankToNull(b.destination);
      if (destination !== null && bannerTarget(destination) === null) {
        return fail("invalid_destination");
      }
      let imageId: string | null | undefined;
      if (b.object_path !== null) {
        const existing = await supabaseAdmin.from("promotional_banner_images").select("id").eq("object_path", b.object_path).maybeSingle();
        if (existing.data === null) {
          const inserted = await supabaseAdmin.from("promotional_banner_images").insert({
            admin_user_id: adminUserId, source_path: b.object_path, object_path: b.object_path, content_type: "image/*", size_bytes: 0,
          }).select("id").single();
          if (inserted.error !== null) {
            return fail("save_failed", 503);
          }
          imageId = inserted.data.id;
        } else {
          imageId = existing.data.id;
        }
      } else if (b.builtin_image !== null) {
        imageId = null;
      }
      const row: BannerWrite = {
        title_en: b.title_en, title_ar: b.title_ar, destination, builtin_image: b.builtin_image, active: b.active, position: b.position, updated_at: now,
      };
      if (imageId !== undefined) {
        row.image_id = imageId;
      }
      const { error } = input.id === null
        ? await supabaseAdmin.from("promotional_banners").insert(row)
        : await supabaseAdmin.from("promotional_banners").update(row).eq("id", input.id);
      return error === null ? { ok: true } : fail("save_failed", 503);
    }
    case "deleteBanner": {
      const { error } = await supabaseAdmin.from("promotional_banners").delete().eq("id", input.id);
      return error === null ? { ok: true } : fail("delete_failed", 503);
    }
    case "saveSettings": {
      const s = input.settings;
      const { error } = await supabaseAdmin.from("store_settings").update({
        ...s, instagram_url: blankToNull(s.instagram_url), facebook_url: blankToNull(s.facebook_url), messenger_url: blankToNull(s.messenger_url),
        contact_email: blankToNull(s.contact_email), updated_at: now, updated_by: adminUserId,
      }).eq("id", 1);
      return error === null ? { ok: true } : fail("save_failed", 503);
    }
    default: {
      return fail("invalid_input");
    }
  }
}

const IMAGE_TYPES = new Map<string, string>([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);

function looksLikeImage(type: string, b: Uint8Array): boolean {
  if (type === "image/jpeg") {
    return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  }
  if (type === "image/png") {
    return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  }
  return b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50;
}

export async function uploadMedia(file: File): Promise<{ ok: true; objectPath: string } | { ok: false; code: string }> {
  const ext = IMAGE_TYPES.get(file.type);
  if (ext === undefined || file.size === 0 || file.size > 5 * 1024 * 1024) {
    return { ok: false, code: "invalid_image" };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!looksLikeImage(file.type, bytes)) {
    return { ok: false, code: "invalid_image" };
  }
  const objectPath = `media/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabaseAdmin.storage.from("store-media").upload(objectPath, bytes, { contentType: file.type, upsert: false });
  return error === null ? { ok: true, objectPath } : { ok: false, code: "upload_failed" };
}
