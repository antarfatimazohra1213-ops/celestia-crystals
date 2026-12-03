/*
 * Builds the public CELESTIA catalog from the admin-managed database rows.
 * Static definitions in src/data/catalog.ts still supply per-game account/server fields;
 * the database decides which games and packages exist, their texts, images, prices and availability.
 */
import type { CategoryId, Game, Package } from "@/data/catalog";
import type { L } from "@/lib/i18n";

export type GameRow = {
  slug: string; name: string; name_ar: string; category: string; image: string;
  currency_en: string; currency_ar: string; tagline_en: string; tagline_ar: string;
  description_en: string; description_ar: string; featured: boolean; popular: boolean;
  available: boolean; position: number;
};
export type PackageRow = {
  id: string; game_slug: string; amount: number | null; name_en: string | null; name_ar: string | null;
  price_dzd: number | null; available: boolean; position: number;
};
export type DiscountRow = {
  id: string; package_id: string; sale_price_dzd: number; title_en: string; title_ar: string;
  detail_en: string; detail_ar: string; starts_at: string | null; ends_at: string | null; active: boolean;
};
export type LiveOffer = { id: string; gameSlug: string; packageId: string; title: L; detail: L; salePriceDzd: number; regularPriceDzd: number | null };

const CATEGORY_IDS: ReadonlyArray<CategoryId> = ["moba", "rpg", "battle-royale", "romance", "sandbox", "action"];
export const ALL_CATEGORIES = CATEGORY_IDS;

function categoryOf(value: string): CategoryId {
  return CATEGORY_IDS.find((c) => c === value) ?? "action";
}

const text = (en: string, ar: string): L => ({ en, ar: ar === "" ? en : ar });

/* A discount is live when it is switched on and now falls inside its optional window. */
export function isDiscountLive(d: DiscountRow, now: Date): boolean {
  if (!d.active) {
    return false;
  }
  if (d.starts_at !== null && new Date(d.starts_at).getTime() > now.getTime()) {
    return false;
  }
  return !(d.ends_at !== null && new Date(d.ends_at).getTime() <= now.getTime());
}

const GENERIC_ACCOUNT = {
  accountLabel: { en: "Player ID", ar: "معرّف اللاعب" },
  accountPlaceholder: { en: "Your in-game player ID", ar: "معرّف اللاعب داخل اللعبة" },
  accountHint: { en: "Copy the complete ID from your in-game profile. We confirm everything before fulfillment.", ar: "انسخ المعرّف كاملًا من ملفك داخل اللعبة. نؤكد كل التفاصيل قبل التنفيذ." },
};

function toPackage(row: PackageRow, discount: DiscountRow | undefined): Package | null {
  const priceDzd = discount === undefined ? row.price_dzd : discount.sale_price_dzd;
  const name = row.name_en !== null && row.name_en !== "" ? text(row.name_en, row.name_ar ?? "") : undefined;
  const extra = discount === undefined ? {} : { regularPriceDzd: row.price_dzd };
  if (row.amount !== null) {
    return name === undefined ? { id: row.id, amount: row.amount, priceDzd, ...extra } : { id: row.id, amount: row.amount, priceDzd, name, ...extra };
  }
  return name === undefined ? null : { id: row.id, amount: null, priceDzd, name, ...extra };
}

export type MergedCatalog = { games: Array<Game>; offers: Array<LiveOffer> };

export function mergeCatalog(
  statics: ReadonlyArray<Game>,
  games: ReadonlyArray<GameRow>,
  packages: ReadonlyArray<PackageRow>,
  discounts: ReadonlyArray<DiscountRow>,
  now: Date,
): MergedCatalog {
  const liveDiscount = new Map<string, DiscountRow>();
  for (const d of discounts) {
    if (!isDiscountLive(d, now)) {
      continue;
    }
    const current = liveDiscount.get(d.package_id);
    if (current === undefined || d.sale_price_dzd < current.sale_price_dzd) {
      liveDiscount.set(d.package_id, d);
    }
  }
  const out: Array<Game> = [];
  const offers: Array<LiveOffer> = [];
  for (const row of games.toSorted((a, b) => a.position - b.position || a.name.localeCompare(b.name))) {
    if (!row.available) {
      continue;
    }
    const base = statics.find((g) => g.slug === row.slug);
    const pkgs: Array<Package> = [];
    for (const p of packages.filter((x) => x.game_slug === row.slug && x.available).toSorted((a, b) => a.position - b.position)) {
      const discount = liveDiscount.get(p.id);
      const pkg = toPackage(p, discount);
      if (pkg === null) {
        continue;
      }
      pkgs.push(pkg);
      if (discount !== undefined) {
        offers.push({
          id: discount.id, gameSlug: row.slug, packageId: p.id,
          title: text(discount.title_en, discount.title_ar), detail: text(discount.detail_en, discount.detail_ar),
          salePriceDzd: discount.sale_price_dzd, regularPriceDzd: p.price_dzd,
        });
      }
    }
    const game: Game = {
      ...(base ?? { ...GENERIC_ACCOUNT, server: null, aliases: [] }),
      slug: row.slug,
      name: row.name,
      nameAr: row.name_ar,
      aliases: base?.aliases ?? [],
      currency: text(row.currency_en, row.currency_ar),
      category: categoryOf(row.category),
      image: row.image === "" ? base?.image ?? "hero.jpg" : row.image,
      featured: row.featured,
      popular: row.popular,
      tagline: text(row.tagline_en, row.tagline_ar),
      description: text(row.description_en, row.description_ar),
      packages: pkgs,
    };
    out.push(game);
  }
  return { games: out, offers };
}

/* Approximate conversions shown next to DZD prices; only positive finite rates are used. */
export function convertDzd(amountDzd: number, rates: Record<string, number>): Array<{ code: string; value: number }> {
  return Object.entries(rates)
    .filter(([, rate]) => Number.isFinite(rate) && rate > 0)
    .map(([code, rate]) => ({ code, value: Math.round(amountDzd * rate * 100) / 100 }));
}
