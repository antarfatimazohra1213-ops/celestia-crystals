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

export function img(path: string): string  {
  return `${import.meta.env.BASE_URL.replace(/\/$/u, "")}/images/${path}`;
}
