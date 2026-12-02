import storeImage0 from "@/assets/celestia-logo.jpg.asset.json";
import storeImage1 from "@/assets/celestia-logo.png.asset.json";
import storeImage2 from "@/assets/free-fire.jpg.asset.json";
import storeImage3 from "@/assets/genshin.jpg.asset.json";
import storeImage4 from "@/assets/hero.jpg.asset.json";
import storeImage5 from "@/assets/hsr.jpg.asset.json";
import storeImage6 from "@/assets/identity-v.jpg.asset.json";
import storeImage7 from "@/assets/lads.jpg.asset.json";
import storeImage8 from "@/assets/marvel-rivals.jpg.asset.json";
import storeImage9 from "@/assets/mlbb.jpg.asset.json";
import storeImage10 from "@/assets/neverness-to-everness.jpg.asset.json";
import storeImage11 from "@/assets/pubg.jpg.asset.json";
import storeImage12 from "@/assets/roblox.jpg.asset.json";
import storeImage13 from "@/assets/wuwa.jpg.asset.json";
import storeImage14 from "@/assets/zenless-zone-zero.jpg.asset.json";
const storeImages = new Map<string, string>([
  ["celestia-logo.jpg", storeImage0.url],
  ["celestia-logo.png", storeImage1.url],
  ["free-fire.jpg", storeImage2.url],
  ["genshin.jpg", storeImage3.url],
  ["hero.jpg", storeImage4.url],
  ["hsr.jpg", storeImage5.url],
  ["identity-v.jpg", storeImage6.url],
  ["lads.jpg", storeImage7.url],
  ["marvel-rivals.jpg", storeImage8.url],
  ["mlbb.jpg", storeImage9.url],
  ["neverness-to-everness.jpg", storeImage10.url],
  ["pubg.jpg", storeImage11.url],
  ["roblox.jpg", storeImage12.url],
  ["wuwa.jpg", storeImage13.url],
  ["zenless-zone-zero.jpg", storeImage14.url],
]);
type SocialMap = { instagram: string | null; facebook: string | null; facebookMessenger: string | null };
/*
 * CELESTIA STORE CONFIG — edit contact + social links here (see CATALOG.md).
 * Social URLs: set to a full https:// URL once the real account exists.
 * Leave null to show a localized "Link coming soon" button instead.
 */
export const STORE = {
  name: "Celestia Store",
  whatsappNumber: "213652069902",
  whatsappDisplay: "0652 06 99 02",
  currency: "DZD",
  maxQty: 10,
} as const;

export const SOCIAL: SocialMap = {
  instagram: "https://www.instagram.com/_celestia_crystals?lqvp=cWR4ODlyM25kd2xr",
  facebook: "https://www.facebook.com/profile.php?id=61596682757767",
  facebookMessenger: "https://m.me/61596682757767",
};

export function waLink(text?: string): string  {
  const base = `https://wa.me/${STORE.whatsappNumber}`;
  return ((text) !== undefined && (text) !== "") ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const STORE_IMAGE_KEYS: ReadonlyArray<string> = [...storeImages.keys()];

/* Built-in artwork keys resolve to managed assets; uploaded media and https URLs pass through. */
export function img(path: string): string  {
  if (path.startsWith("/api/media/") || path.startsWith("https://")) {
    return path;
  }
  return storeImages.get(path) ?? "";
}
