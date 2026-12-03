import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminShell, Field, areaCls, fieldCls } from "@/components/admin/admin-shell";
import { ImagePicker } from "@/components/admin/image-picker";
import { adminErrorMessage, useAdminAction, useAdminStore } from "@/lib/admin-client";
import type { AdminBanner, AdminStore } from "@/lib/admin-client";
import { en, ar } from "@/lib/dict";
import { usePageMeta } from "@/lib/format";
import { img } from "@/config";

type BannerDraft = { title_en: string; title_ar: string; destination: string; image: string; objectPath: string | null; active: boolean; position: string };

const TEXTS = [
  { key: "hero.badge", label: "Homepage badge", en: en.hero.badge, ar: ar.hero.badge, long: false },
  { key: "hero.title", label: "Homepage headline", en: en.hero.title, ar: ar.hero.title, long: false },
  { key: "hero.body", label: "Homepage introduction", en: en.hero.body, ar: ar.hero.body, long: true },
  { key: "home.statement", label: "Store statement", en: en.home.statement, ar: ar.home.statement, long: true },
] as const;
const SECTIONS = [
  ["banners", "Promotional banners"], ["featured", "Featured games"], ["popular", "Popular games"], ["offers", "Offers"],
  ["reviews", "Customer reviews"], ["categories", "Categories"], ["faq", "FAQ"], ["statement", "Statement & social links"],
] as const;

function TextsAndSections({ store }: { store: AdminStore }): React.JSX.Element {
  const act = useAdminAction();
  const initial = Object.fromEntries(store.content.map((c) => [c.key, c]));
  type Entry = { en: string; ar: string; visible: boolean };
  const [values, setValues] = useState<Record<string, Entry>>(() => Object.fromEntries<Entry>([
    ...TEXTS.map((t): [string, Entry] => [t.key, { en: initial[t.key]?.value_en ?? "", ar: initial[t.key]?.value_ar ?? "", visible: true }]),
    ...SECTIONS.map(([k]): [string, Entry] => [`section.${k}`, { en: "", ar: "", visible: initial[`section.${k}`]?.visible ?? true }]),
  ]));
  const update = (key: string, patch: Partial<{ en: string; ar: string; visible: boolean }>): void => {
    setValues((cur) => ({ ...cur, [key]: { en: "", ar: "", visible: true, ...cur[key], ...patch } }));
  };
  return (
    <form className="grid gap-6" onSubmit={(e) => {
      e.preventDefault();
      act.mutate({ action: "saveContent", items: Object.entries(values).map(([key, v]) => ({ key, value_en: v.en, value_ar: v.ar, visible: v.visible })) },
        { onSuccess: () => { toast.success("Website content saved"); } });
    }}>
      <section className="soft-card grid gap-4 rounded-3xl p-5">
        <div><h2 className="text-xl">Homepage texts</h2><p className="mt-1 text-sm text-muted-foreground">Leave a field empty to keep the original CELESTIA wording (shown as the placeholder).</p></div>
        {TEXTS.map((t) => (
          <div key={t.key} className="grid gap-3 sm:grid-cols-2">
            <Field label={`${t.label} (English)`}>{t.long
              ? <textarea rows={3} className={areaCls} placeholder={t.en} value={values[t.key]?.en ?? ""} onChange={(e) => { update(t.key, { en: e.target.value }); }} />
              : <input className={fieldCls} placeholder={t.en} value={values[t.key]?.en ?? ""} onChange={(e) => { update(t.key, { en: e.target.value }); }} />}</Field>
            <Field label={`${t.label} (Arabic)`}>{t.long
              ? <textarea rows={3} dir="rtl" className={areaCls} placeholder={t.ar} value={values[t.key]?.ar ?? ""} onChange={(e) => { update(t.key, { ar: e.target.value }); }} />
              : <input dir="rtl" className={fieldCls} placeholder={t.ar} value={values[t.key]?.ar ?? ""} onChange={(e) => { update(t.key, { ar: e.target.value }); }} />}</Field>
          </div>
        ))}
      </section>
      <section className="soft-card rounded-3xl p-5">
        <h2 className="text-xl">Homepage sections</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {SECTIONS.map(([k, label]) => (
            <label key={k} className="inline-flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4" checked={values[`section.${k}`]?.visible ?? true} onChange={(e) => { update(`section.${k}`, { visible: e.target.checked }); }} />Show “{label}”</label>
          ))}
        </div>
      </section>
      {act.error !== null && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{adminErrorMessage(act.error)}</p>}
      <button type="submit" disabled={act.isPending} className="btn-rose justify-self-start rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60">{act.isPending ? "Saving…" : "Save texts & sections"}</button>
    </form>
  );
}

function BannerForm({ initial, onDone }: { initial: AdminBanner | null; onDone: () => void }): React.JSX.Element {
  const act = useAdminAction();
  const [b, setB] = useState<BannerDraft>({
    title_en: initial?.title_en ?? "", title_ar: initial?.title_ar ?? "", destination: initial?.destination ?? "",
    image: initial?.image ?? "hero.jpg", objectPath: null, active: initial?.active ?? true, position: String(initial?.position ?? 0),
  });
  const builtin = b.objectPath === null && !b.image.startsWith("/api/media/") ? b.image : null;
  return (
    <form className="soft-card grid gap-4 rounded-3xl p-5 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      act.mutate({ action: "saveBanner", id: initial?.id ?? null, banner: {
        title_en: b.title_en, title_ar: b.title_ar, destination: b.destination, builtin_image: builtin, object_path: b.objectPath,
        active: b.active, position: Math.max(0, Number(b.position) || 0),
      } }, { onSuccess: () => { toast.success("Banner saved"); onDone(); } });
    }}>
      <h2 className="text-xl sm:col-span-2">{initial === null ? "New banner" : "Edit banner"}</h2>
      <Field label="Title (English)"><input required className={fieldCls} value={b.title_en} onChange={(e) => { setB({ ...b, title_en: e.target.value }); }} /></Field>
      <Field label="Title (Arabic)"><input dir="rtl" className={fieldCls} value={b.title_ar} onChange={(e) => { setB({ ...b, title_ar: e.target.value }); }} /></Field>
      <Field label="Link (e.g. /game/genshin-impact or https://…)"><input className={fieldCls} value={b.destination} onChange={(e) => { setB({ ...b, destination: e.target.value }); }} /></Field>
      <Field label="Display order"><input inputMode="numeric" className={fieldCls} value={b.position} onChange={(e) => { setB({ ...b, position: e.target.value }); }} /></Field>
      <ImagePicker label="Banner image" value={b.image} onChange={(image) => { setB((cur) => ({ ...cur, image, objectPath: image.startsWith("/api/media/") ? cur.objectPath : null })); }}
        onUploaded={(objectPath) => { setB((cur) => ({ ...cur, objectPath })); }} />
      <label className="inline-flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4" checked={b.active} onChange={(e) => { setB({ ...b, active: e.target.checked }); }} />Show on homepage</label>
      {act.error !== null && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive sm:col-span-2">{adminErrorMessage(act.error)}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={act.isPending} className="btn-rose rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60">{act.isPending ? "Saving…" : "Save banner"}</button>
        <button type="button" onClick={onDone} className="btn-outline rounded-full px-6 py-3 text-sm font-bold">Cancel</button>
      </div>
    </form>
  );
}

function Banners({ store }: { store: AdminStore }): React.JSX.Element {
  const del = useAdminAction();
  const [editing, setEditing] = useState<AdminBanner | "new" | null>(null);
  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Banners</h2>
        {editing === null && <button type="button" className="btn-rose inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold" onClick={() => { setEditing("new"); }}><Plus className="h-4 w-4" />New banner</button>}
      </div>
      {editing !== null && <BannerForm key={editing === "new" ? "new" : editing.id} initial={editing === "new" ? null : editing} onDone={() => { setEditing(null); }} />}
      {store.banners.length === 0 && <p className="soft-card rounded-3xl p-6 text-center text-sm text-muted-foreground">No banners yet.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {store.banners.map((b) => (
          <article key={b.id} className="soft-card grid grid-cols-[6rem_minmax(0,1fr)] gap-3 rounded-3xl p-3" data-testid={`admin-banner-${b.id}`}>
            <img src={img(b.image)} alt="" className="h-20 w-24 rounded-2xl bg-secondary object-cover" />
            <div className="min-w-0">
              <p className="truncate font-bold text-[hsl(var(--wine))]">{b.title_en}</p>
              <p className="truncate text-xs text-muted-foreground">{b.destination ?? "No link"} · {b.active ? "Visible" : "Hidden"}</p>
              <div className="mt-2 flex gap-2">
                <button type="button" className="btn-outline rounded-full px-3 py-1 text-xs font-bold" onClick={() => { setEditing(b); }}>Edit</button>
                <button type="button" aria-label="Delete banner" className="btn-outline grid h-7 w-7 place-items-center rounded-full text-destructive"
                  onClick={() => { if (window.confirm("Delete this banner?")) { del.mutate({ action: "deleteBanner", id: b.id }, { onSuccess: () => { toast.success("Banner deleted"); } }); } }}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function AdminContentPage(): React.JSX.Element {
  usePageMeta("Website content", "Manage CELESTIA website content.", "CELESTIA");
  const store = useAdminStore();
  return (
    <AdminShell title="Website Content" subtitle="Manage banners, images, homepage texts and which homepage sections are shown." next="/admin/content">
      {store.data === undefined ? <p className="py-10 text-center text-sm text-muted-foreground">{store.isLoading ? "Loading…" : "Content could not load."}</p> : (
        <div className="grid gap-10"><Banners store={store.data} /><TextsAndSections store={store.data} /></div>
      )}
    </AdminShell>
  );
}
