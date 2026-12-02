/* Client-safe validation for CELESTIA admin dashboard edits (shared by the API and the forms). */
import { z } from "zod";

const slug = z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/u);
const short = (max: number): z.ZodString => z.string().trim().max(max);
const imageRef = z.string().trim().max(500).refine((v) => v === "" || v.startsWith("/api/media/media/") || v.startsWith("https://") || /^[a-z0-9-]+\.(jpg|png)$/u.test(v), "invalid_image");
const price = z.number().int().positive().max(100_000_000).nullable();
const optionalUrl = z.string().trim().max(500).nullable().refine((v) => v === null || v === "" || v.startsWith("https://"), "invalid_url");
const dateOrNull = z.string().trim().nullable().refine((v) => v === null || v === "" || !Number.isNaN(Date.parse(v)), "invalid_date");

export const gameInput = z.object({
  slug, name: short(120).min(1), name_ar: short(120), category: z.enum(["moba", "rpg", "battle-royale", "romance", "sandbox", "action"]),
  image: imageRef, currency_en: short(60), currency_ar: short(60), tagline_en: short(300), tagline_ar: short(300),
  description_en: short(4000), description_ar: short(4000), featured: z.boolean(), popular: z.boolean(), available: z.boolean(),
  position: z.number().int().min(0).max(10_000),
});
export const packageInput = z.object({
  id: slug, game_slug: slug, amount: z.number().int().positive().max(100_000_000).nullable(),
  name_en: short(120).nullable(), name_ar: short(120).nullable(), price_dzd: price, available: z.boolean(),
  position: z.number().int().min(0).max(10_000),
}).refine((p) => p.amount !== null || (p.name_en !== null && p.name_en !== ""), "package_needs_amount_or_name");
export const discountInput = z.object({
  package_id: slug, sale_price_dzd: z.number().int().positive().max(100_000_000),
  title_en: short(120).min(1), title_ar: short(120), detail_en: short(300), detail_ar: short(300),
  starts_at: dateOrNull, ends_at: dateOrNull, active: z.boolean(),
});
export const contentInput = z.array(z.object({ key: z.string().regex(/^(hero|home|section)\.[a-z]+$/u), value_en: short(600), value_ar: short(600), visible: z.boolean() })).max(40);
export const bannerInput = z.object({
  title_en: short(120).min(1), title_ar: short(120), destination: z.string().trim().max(500).nullable(),
  builtin_image: z.string().regex(/^[a-z0-9-]+\.(jpg|png)$/u).nullable(), object_path: z.string().regex(/^media\/[0-9a-f-]{36}\.(jpg|png|webp)$/u).nullable(),
  active: z.boolean(), position: z.number().int().min(0).max(10_000),
});
export const settingsInput = z.object({
  store_name: short(80).min(1), currency: z.string().trim().regex(/^[A-Z]{3}$/u),
  exchange_rates: z.record(z.string().regex(/^[A-Z]{3}$/u), z.number().positive().max(1_000_000)),
  whatsapp_number: z.string().trim().regex(/^[0-9]{8,15}$/u), whatsapp_display: short(40),
  instagram_url: optionalUrl, facebook_url: optionalUrl, messenger_url: optionalUrl,
  contact_email: z.string().trim().max(254).nullable().refine((v) => v === null || v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(v), "invalid_email"),
});

export const adminAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("saveGame"), originalSlug: slug.nullable(), game: gameInput }),
  z.object({ action: z.literal("deleteGame"), slug }),
  z.object({ action: z.literal("savePackage"), originalId: slug.nullable(), pkg: packageInput }),
  z.object({ action: z.literal("deletePackage"), id: slug }),
  z.object({ action: z.literal("saveDiscount"), id: z.uuid().nullable(), discount: discountInput }),
  z.object({ action: z.literal("deleteDiscount"), id: z.uuid() }),
  z.object({ action: z.literal("saveContent"), items: contentInput }),
  z.object({ action: z.literal("saveBanner"), id: z.uuid().nullable(), banner: bannerInput }),
  z.object({ action: z.literal("deleteBanner"), id: z.uuid() }),
  z.object({ action: z.literal("saveSettings"), settings: settingsInput }),
]);
export type AdminAction = z.infer<typeof adminAction>;
export type GameInput = z.infer<typeof gameInput>;
export type PackageInput = z.infer<typeof packageInput>;
export type DiscountInput = z.infer<typeof discountInput>;
export type BannerInput = z.infer<typeof bannerInput>;
export type SettingsInput = z.infer<typeof settingsInput>;
