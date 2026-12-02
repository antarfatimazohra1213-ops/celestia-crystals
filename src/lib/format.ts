import { useEffect } from "react";
import type { Lang } from "@/lib/i18n";
import type { Game, Package } from "@/data/catalog";

const group = (n: number): string  => new Intl.NumberFormat("en-US").format(n).replaceAll(',', " ");

export const formatDZD = (n: number, lang: Lang): string  => `${group(n)} ${lang === "ar" ? "د.ج" : "DZD"}`;
export const priceLabel = (n: number | null, lang: Lang): string  =>
  n === null || !(n > 0) ? (lang === "ar" ? "السعر عند الطلب" : "Price on request") : formatDZD(n, lang);
export const amountLabel = (game: Game, pkg: Package, lang: Lang): string  => {
  if (pkg.name) {return pkg.name[lang];}
  if (pkg.amount === null) {throw new Error(`Package ${pkg.id} is missing a display name`);}
  return `${group(pkg.amount)} ${game.currency[lang]}`;
};

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.append(el);
  }
  el.content = content;
}

export function usePageMeta(title: string, description: string, suffix: string): void  {
  useEffect((): void  => {
    const full = `${title} | ${suffix}`;
    document.title = full;
    setMeta("name", "description", description);
    setMeta("property", "og:title", full);
    setMeta("property", "og:description", description);
    setMeta("name", "twitter:title", full);
    setMeta("name", "twitter:description", description);
  }, [title, description, suffix]);
}

/* Algerian mobile: 05/06/07 + 8 digits, optionally +213 / 00213 / 213 prefix */
export function normalizeDzPhone(input: string): string | null {
  const d = input.replaceAll(/[\s.\-()]/gu, "").replaceAll(/[٠-٩۰-۹]/gu, (c) => {
    const codePoint = (c.codePointAt(0) ?? 0);
    const zeroCodePoint = codePoint >= 0x06_f0 ? 0x06_f0 : 0x06_60;
    return String(codePoint - zeroCodePoint);
  });
  const m = d.match(/^(?:\+213|00213|213|0)([567]\d{8})$/u);
  return m ? `0${m[1]}` : null;
}

/* Normalize for bilingual search: lowercase, strip Arabic diacritics/tatweel, unify alef/ya/ta marbuta. */
export function norm(s: string): string  {
  return s.toLowerCase()
    .replaceAll(/[\u064B-\u0652\u0640]/gu, "")
    .replaceAll(/[أإآ]/gu, "ا").replaceAll('ى', "ي").replaceAll('ة', "ه")
    .replaceAll(/[^\p{L}\p{N}]+/gu, " ").trim();
}
