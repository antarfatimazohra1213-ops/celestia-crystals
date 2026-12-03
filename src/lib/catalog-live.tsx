import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import type { Game } from "@/data/catalog";
import type { LiveOffer } from "@/lib/catalog-merge";
import { getPublicCatalog } from "@/lib/catalog.functions";
import type { L, Lang } from "@/lib/i18n";

export type PublicSettings = {
  storeName: string; currency: string; exchangeRates: Record<string, number>;
  whatsappNumber: string; whatsappDisplay: string;
  instagramUrl: string | null; facebookUrl: string | null; messengerUrl: string | null; contactEmail: string | null;
};
export type ContentItem = { en: string; ar: string; visible: boolean };
export type PublicBanner = { id: string; title: L; destination: string | null; image: string };
export type PublicCatalog = {
  games: Array<Game>; offers: Array<LiveOffer>; settings: PublicSettings;
  content: Record<string, ContentItem>; banners: Array<PublicBanner>;
};

export const PUBLIC_CATALOG_KEY = ["public-catalog"] as const;
export const publicCatalogQuery = queryOptions({
  queryKey: PUBLIC_CATALOG_KEY,
  queryFn: (): Promise<PublicCatalog> => getPublicCatalog(),
  staleTime: 30_000,
});

const CatalogContext = createContext<PublicCatalog | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const { data } = useSuspenseQuery(publicCatalogQuery);
  return <CatalogContext.Provider value={data}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): PublicCatalog {
  const ctx = useContext(CatalogContext);
  if (ctx === null) {
    throw new Error("useCatalog must be used inside CatalogProvider");
  }
  return ctx;
}

export const findGame = (games: ReadonlyArray<Game>, slug: string): Game | undefined => games.find((g) => g.slug === slug);

/* Admin-edited text for a content key, or the built-in translation when left empty. */
export function useContentText(): (key: string, fallback: string, lang: Lang) => string {
  const { content } = useCatalog();
  return (key, fallback, lang) => {
    const item = content[key];
    const value = item === undefined ? "" : item[lang].trim() === "" ? item.en : item[lang];
    return value.trim() === "" ? fallback : value;
  };
}

export function useSectionVisible(): (key: string) => boolean {
  const { content } = useCatalog();
  return (key) => content[`section.${key}`]?.visible ?? true;
}

export type StoreContact = { waLink: (text?: string) => string; settings: PublicSettings };

export function useStoreContact(): StoreContact {
  const { settings } = useCatalog();
  return {
    settings,
    waLink: (msg?: string): string => {
      const base = `https://wa.me/${settings.whatsappNumber}`;
      return msg !== undefined && msg !== "" ? `${base}?text=${encodeURIComponent(msg)}` : base;
    },
  };
}
