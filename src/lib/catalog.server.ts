import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { GAMES } from "@/data/catalog";
import { mergeCatalog } from "@/lib/catalog-merge";
import type { ContentItem, PublicBanner, PublicCatalog, PublicSettings } from "@/lib/catalog-live";

export const MEDIA_BUCKET = "store-media";
export const mediaUrl = (objectPath: string): string => `/api/media/${objectPath}`;

/* Copies the original CELESTIA catalog into the database once, so later admin edits (including deletions) stick. */
export async function ensureCatalogSeeded(): Promise<void> {
  const { data, error } = await supabaseAdmin.from("store_settings").select("catalog_seeded_at").eq("id", 1).maybeSingle();
  if (error !== null || data === null || data.catalog_seeded_at !== null) {
    return;
  }
  const games = GAMES.map((g, i) => ({
    slug: g.slug, name: g.name, name_ar: g.nameAr, category: g.category, image: g.image,
    currency_en: g.currency.en, currency_ar: g.currency.ar, tagline_en: g.tagline.en, tagline_ar: g.tagline.ar,
    description_en: g.description.en, description_ar: g.description.ar, featured: g.featured, popular: g.popular,
    available: true, position: i,
  }));
  const packages = GAMES.flatMap((g) => g.packages.map((p, j) => ({
    id: p.id, game_slug: g.slug, amount: p.amount, name_en: p.name?.en ?? null, name_ar: p.name?.ar ?? null,
    price_dzd: p.priceDzd, available: true, position: j,
  })));
  const gamesResult = await supabaseAdmin.from("catalog_games").upsert(games, { onConflict: "slug", ignoreDuplicates: true });
  if (gamesResult.error !== null) {
    return;
  }
  const packagesResult = await supabaseAdmin.from("catalog_packages").upsert(packages, { onConflict: "id", ignoreDuplicates: true });
  if (packagesResult.error !== null) {
    return;
  }
  await supabaseAdmin.from("store_settings").update({ catalog_seeded_at: new Date().toISOString() }).eq("id", 1).is("catalog_seeded_at", null);
}

const ratesSchema = z.record(z.string(), z.number());

export async function loadSettings(): Promise<PublicSettings> {
  const { data, error } = await supabaseAdmin.from("store_settings").select("*").eq("id", 1).maybeSingle();
  if (error !== null || data === null) {
    throw new Error("store_settings_unavailable");
  }
  const rates = ratesSchema.safeParse(data.exchange_rates);
  return {
    storeName: data.store_name, currency: data.currency, exchangeRates: rates.success ? rates.data : {},
    whatsappNumber: data.whatsapp_number, whatsappDisplay: data.whatsapp_display,
    instagramUrl: data.instagram_url, facebookUrl: data.facebook_url, messengerUrl: data.messenger_url,
    contactEmail: data.contact_email,
  };
}

export async function loadBanners(onlyActive: boolean): Promise<Array<PublicBanner & { active: boolean; position: number; builtinImage: string | null; imageId: string | null; titleEn: string; titleAr: string }>> {
  let query = supabaseAdmin.from("promotional_banners").select("*, promotional_banner_images(object_path)").order("position").order("created_at");
  if (onlyActive) {
    query = query.eq("active", true);
  }
  const { data, error } = await query;
  if (error !== null) {
    throw new Error("banners_unavailable");
  }
  return data.map((b) => {
    const objectPath = b.promotional_banner_images?.object_path ?? null;
    const image = objectPath !== null ? mediaUrl(objectPath) : b.builtin_image ?? "hero.jpg";
    return {
      id: b.id, title: { en: b.title_en, ar: b.title_ar === "" ? b.title_en : b.title_ar }, destination: b.destination, image,
      active: b.active, position: b.position, builtinImage: b.builtin_image, imageId: b.image_id, titleEn: b.title_en, titleAr: b.title_ar,
    };
  });
}

export async function loadPublicCatalog(): Promise<PublicCatalog> {
  await ensureCatalogSeeded();
  const [games, packages, discounts, content, settings, banners] = await Promise.all([
    supabaseAdmin.from("catalog_games").select("*"),
    supabaseAdmin.from("catalog_packages").select("*"),
    supabaseAdmin.from("catalog_discounts").select("*"),
    supabaseAdmin.from("site_content").select("*"),
    loadSettings(),
    loadBanners(true),
  ]);
  if (games.error !== null || packages.error !== null || discounts.error !== null || content.error !== null) {
    throw new Error("catalog_unavailable");
  }
  const merged = mergeCatalog(GAMES, games.data, packages.data, discounts.data, new Date());
  const contentMap: Record<string, ContentItem> = {};
  for (const row of content.data) {
    contentMap[row.key] = { en: row.value_en, ar: row.value_ar, visible: row.visible };
  }
  return {
    games: merged.games, offers: merged.offers, settings, content: contentMap,
    banners: banners.map((b) => ({ id: b.id, title: b.title, destination: b.destination, image: b.image })),
  };
}
