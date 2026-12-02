import { Link } from "@/lib/router-compat";
import { Gift } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { getPackage } from "@/data/catalog";
import { img } from "@/config";
import { findGame, useCatalog, useStoreContact } from "@/lib/catalog-live";
import { useI18n } from "@/lib/i18n";
import { amountLabel, priceLabel, usePageMeta } from "@/lib/format";
import { PageHead } from "@/components/shop/page-head";

export default function Offers(): React.JSX.Element  {
  const { t, l, lang } = useI18n();
  const { offers: OFFERS, games } = useCatalog();
  const { waLink } = useStoreContact();
  usePageMeta(t.meta.offersTitle, t.meta.offersDesc, t.meta.suffix);
  return (
    <>
      <PageHead eyebrow={t.offers.eyebrow} title={t.offers.title}>{t.offers.sub}</PageHead>
      <div className="mx-auto max-w-6xl px-5 pt-8">
        {OFFERS.length === 0 ? (
          <div className="soft-card mx-auto flex max-w-xl flex-col items-center rounded-[2rem] px-6 py-14 text-center" data-testid="status-no-offers">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-secondary text-[hsl(var(--wine))]"><Gift className="h-7 w-7" /></span>
            <h2 className="mt-4 text-2xl">{t.offers.noneTitle}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.offers.noneBody}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link href="/games" className="btn-rose rounded-full px-6 py-3 text-sm font-bold" data-testid="link-offers-games">{t.offers.browse}</Link>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-outline inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold" data-testid="link-offers-whatsapp"><SiWhatsapp className="h-4 w-4" />{t.offers.ask}</a>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {OFFERS.map((o) => {
              const g = findGame(games, o.gameSlug); const p = g && getPackage(g, o.packageId);
              if (!g || !p) {return null;}
              return (
                <Link key={o.id} href={`/game/${g.slug}`} className="soft-card flex items-center gap-4 rounded-[1.6rem] p-3">
                  <img src={img(g.image)} alt="" className="h-24 w-20 rounded-2xl object-cover" />
                  <div><p className="font-bold text-[hsl(var(--wine))]">{l(o.title)}</p><p className="text-sm"><bdi>{g.name}</bdi> · {amountLabel(g, p, lang)}</p><p className="text-xs text-muted-foreground">{l(o.detail)}</p><p className="mt-1 text-sm font-bold text-[hsl(var(--wine))]" data-testid={`text-offer-price-${o.id}`}><bdi>{priceLabel(o.salePriceDzd, lang)}</bdi>{o.regularPriceDzd !== null && <s className="ms-2 text-xs font-normal text-muted-foreground"><bdi>{priceLabel(o.regularPriceDzd, lang)}</bdi></s>}</p></div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
