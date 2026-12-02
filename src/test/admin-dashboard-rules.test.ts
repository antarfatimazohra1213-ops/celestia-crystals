import { describe, expect, it } from "vitest";
import { GAMES } from "@/data/catalog";
import { convertDzd, isDiscountLive, mergeCatalog } from "@/lib/catalog-merge";
import type { DiscountRow, GameRow, PackageRow } from "@/lib/catalog-merge";
import { summarizeOrders } from "@/lib/admin-overview";
import { adminAction } from "@/lib/admin-schemas";

const now = new Date("2026-12-02T12:00:00Z");
const game = (over: Partial<GameRow> = {}): GameRow => ({
  slug: "genshin-impact", name: "Genshin Impact", name_ar: "", category: "rpg", image: "genshin.jpg", currency_en: "Crystals", currency_ar: "",
  tagline_en: "t", tagline_ar: "", description_en: "d", description_ar: "", featured: true, popular: false, available: true, position: 0, ...over,
});
const pkg = (over: Partial<PackageRow> = {}): PackageRow => ({ id: "gi-60", game_slug: "genshin-impact", amount: 60, name_en: null, name_ar: null, price_dzd: 500, available: true, position: 0, ...over });
const discount = (over: Partial<DiscountRow> = {}): DiscountRow => ({ id: "d1", package_id: "gi-60", sale_price_dzd: 400, title_en: "Sale", title_ar: "", detail_en: "", detail_ar: "", starts_at: null, ends_at: null, active: true, ...over });

describe("live catalog", () => {
  it("hides unavailable games and packages", () => {
    const r = mergeCatalog(GAMES, [game(), game({ slug: "hidden", available: false })], [pkg(), pkg({ id: "gi-330", available: false })], [], now);
    expect(r.games.map((g) => g.slug)).toEqual(["genshin-impact"]);
    expect(r.games[0]?.packages.map((p) => p.id)).toEqual(["gi-60"]);
  });
  it("keeps the original account fields for existing games", () => {
    const r = mergeCatalog(GAMES, [game()], [pkg()], [], now);
    expect(r.games[0]?.server?.kind).toBe("select");
  });
  it("applies a live discount as the price and lists it as an offer", () => {
    const r = mergeCatalog(GAMES, [game()], [pkg()], [discount()], now);
    expect(r.games[0]?.packages[0]?.priceDzd).toBe(400);
    expect(r.games[0]?.packages[0]?.regularPriceDzd).toBe(500);
    expect(r.offers).toHaveLength(1);
  });
  it("ignores switched-off, future and expired discounts", () => {
    expect(isDiscountLive(discount({ active: false }), now)).toBe(false);
    expect(isDiscountLive(discount({ starts_at: "2026-12-03T00:00:00Z" }), now)).toBe(false);
    expect(isDiscountLive(discount({ ends_at: "2026-12-01T00:00:00Z" }), now)).toBe(false);
    expect(isDiscountLive(discount({ starts_at: "2026-12-01T00:00:00Z", ends_at: "2026-12-03T00:00:00Z" }), now)).toBe(true);
  });
  it("converts DZD with configured rates only", () => {
    expect(convertDzd(1000, { EUR: 0.0068, BAD: 0 })).toEqual([{ code: "EUR", value: 6.8 }]);
  });
});

describe("overview", () => {
  it("counts completed sales and open value separately, never rejected", () => {
    const s = summarizeOrders([
      { status: "completed", known_subtotal_dzd: 1000, created_at: "2026-12-01T00:00:00Z" },
      { status: "accepted", known_subtotal_dzd: 300, created_at: "2026-11-01T00:00:00Z" },
      { status: "rejected", known_subtotal_dzd: 999, created_at: "2026-12-01T00:00:00Z" },
      { status: "pending", known_subtotal_dzd: 50, created_at: "2026-12-02T00:00:00Z" },
    ], now);
    expect(s.completedSalesDzd).toBe(1000);
    expect(s.openValueDzd).toBe(300);
    expect(s.byStatus.pending).toBe(1);
    expect(s.ordersLast7Days).toBe(3);
  });
});

describe("admin input", () => {
  it("rejects a package with neither amount nor name and a non-https social link", () => {
    expect(adminAction.safeParse({ action: "savePackage", originalId: null, pkg: { id: "x-1", game_slug: "x", amount: null, name_en: null, name_ar: null, price_dzd: null, available: true, position: 0 } }).success).toBe(false);
    expect(adminAction.safeParse({ action: "saveSettings", settings: { store_name: "C", currency: "DZD", exchange_rates: {}, whatsapp_number: "213652069902", whatsapp_display: "x", instagram_url: "javascript:alert(1)", facebook_url: null, messenger_url: null, contact_email: null } }).success).toBe(false);
  });
});
