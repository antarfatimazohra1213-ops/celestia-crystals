import { ArrowRight } from "lucide-react";
import { img } from "@/config";
import { Link } from "@/lib/router-compat";
import { useI18n } from "@/lib/i18n";
import { useCatalog } from "@/lib/catalog-live";
import { BANNER_TEXT, bannerTarget } from "./banner-utils";

/* Admin-managed promotional banners; shown only when at least one is active. */
export function HomeBanners(): React.JSX.Element | null {
  const { banners } = useCatalog();
  const { l, lang } = useI18n();
  if (banners.length === 0) {
    return null;
  }
  const copy = BANNER_TEXT[lang];
  return (
    <section className="mx-auto max-w-6xl px-5 pt-10" aria-label={copy.region} data-testid="section-banners">
      <div className={`grid gap-3 ${banners.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {banners.map((b) => {
          const target = bannerTarget(b.destination);
          const inner = (
            <>
              <img src={img(b.image)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-[linear-gradient(90deg,hsl(343_50%_20%/.75),transparent_75%)] rtl:bg-[linear-gradient(270deg,hsl(343_50%_20%/.75),transparent_75%)]" />
              <span className="relative z-10 flex h-full flex-col justify-end p-5 text-[hsl(30_60%_98%)]">
                <span className="text-xs font-bold uppercase tracking-wide opacity-80">{copy.eyebrow}</span>
                <span className="mt-1 font-serif text-2xl leading-tight" data-testid={`text-banner-${b.id}`}>{l(b.title)}</span>
                {target !== null && <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold">{copy.cta}<ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></span>}
              </span>
            </>
          );
          const cls = "soft-card relative block aspect-[16/7] overflow-hidden rounded-[1.8rem]";
          if (target === null) {
            return <div key={b.id} className={cls}>{inner}</div>;
          }
          return target.kind === "internal"
            ? <Link key={b.id} href={target.href} className={cls}>{inner}</Link>
            : <a key={b.id} href={target.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>;
        })}
      </div>
    </section>
  );
}
