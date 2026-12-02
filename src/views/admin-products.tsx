import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { img } from "@/config";
import { AdminShell, Field, areaCls, fieldCls } from "@/components/admin/admin-shell";
import { ImagePicker } from "@/components/admin/image-picker";
import { adminErrorMessage, useAdminAction, useAdminStore } from "@/lib/admin-client";
import type { AdminGame, AdminPackage } from "@/lib/admin-client";
import { ALL_CATEGORIES } from "@/lib/catalog-merge";
import { formatDZD, usePageMeta } from "@/lib/format";

const EMPTY_GAME: AdminGame = {
  slug: "", name: "", name_ar: "", category: "action", image: "hero.jpg", currency_en: "", currency_ar: "",
  tagline_en: "", tagline_ar: "", description_en: "", description_ar: "", featured: false, popular: false, available: true, position: 100,
};
const toNum = (v: string): number | null => { const n = Number(v); return v.trim() !== "" && Number.isInteger(n) && n > 0 ? n : null; };

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }): React.JSX.Element {
  return <label className="inline-flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={checked} onChange={(e) => { onChange(e.target.checked); }} />{label}</label>;
}

function GameForm({ initial, isNew, onSaved }: { initial: AdminGame; isNew: boolean; onSaved: (slug: string) => void }): React.JSX.Element {
  const act = useAdminAction();
  const [g, setG] = useState(initial);
  const set = (patch: Partial<AdminGame>): void => { setG((cur) => ({ ...cur, ...patch })); };
  return (
    <form className="soft-card grid gap-4 rounded-3xl p-5 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      act.mutate({ action: "saveGame", originalSlug: isNew ? null : initial.slug, game: g }, { onSuccess: () => { toast.success(`${g.name} saved`); onSaved(g.slug); } });
    }}>
      <h2 className="text-xl sm:col-span-2">{isNew ? "New game" : `Edit ${initial.name}`}</h2>
      <Field label="Name (English)"><input required className={fieldCls} value={g.name} onChange={(e) => { set({ name: e.target.value }); }} /></Field>
      <Field label="Name (Arabic)"><input className={fieldCls} dir="rtl" value={g.name_ar} onChange={(e) => { set({ name_ar: e.target.value }); }} /></Field>
      <Field label="Web address (e.g. genshin-impact)"><input required className={fieldCls} value={g.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" onChange={(e) => { set({ slug: e.target.value.toLowerCase() }); }} /></Field>
      <Field label="Category"><select className={fieldCls} value={g.category} onChange={(e) => { set({ category: ALL_CATEGORIES.find((c) => c === e.target.value) ?? "action" }); }}>{ALL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></Field>
      <Field label="In-game currency (English)"><input className={fieldCls} value={g.currency_en} placeholder="Diamonds" onChange={(e) => { set({ currency_en: e.target.value }); }} /></Field>
      <Field label="In-game currency (Arabic)"><input className={fieldCls} dir="rtl" value={g.currency_ar} onChange={(e) => { set({ currency_ar: e.target.value }); }} /></Field>
      <Field label="Short tagline (English)"><input className={fieldCls} value={g.tagline_en} onChange={(e) => { set({ tagline_en: e.target.value }); }} /></Field>
      <Field label="Short tagline (Arabic)"><input className={fieldCls} dir="rtl" value={g.tagline_ar} onChange={(e) => { set({ tagline_ar: e.target.value }); }} /></Field>
      <Field label="Description (English)"><textarea rows={4} className={areaCls} value={g.description_en} onChange={(e) => { set({ description_en: e.target.value }); }} /></Field>
      <Field label="Description (Arabic)"><textarea rows={4} dir="rtl" className={areaCls} value={g.description_ar} onChange={(e) => { set({ description_ar: e.target.value }); }} /></Field>
      <ImagePicker value={g.image} onChange={(image) => { set({ image }); }} />
      <div className="grid content-start gap-3">
        <Field label="Display order (lower shows first)"><input type="number" min={0} className={fieldCls} value={g.position} onChange={(e) => { set({ position: Math.max(0, Number(e.target.value) || 0) }); }} /></Field>
        <Toggle label="Available on the website" checked={g.available} onChange={(available) => { set({ available }); }} />
        <Toggle label="Featured on homepage" checked={g.featured} onChange={(featured) => { set({ featured }); }} />
        <Toggle label="Popular" checked={g.popular} onChange={(popular) => { set({ popular }); }} />
      </div>
      {act.error !== null && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive sm:col-span-2">{adminErrorMessage(act.error)}</p>}
      <button type="submit" disabled={act.isPending} className="btn-rose justify-self-start rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60">{act.isPending ? "Saving…" : isNew ? "Create game" : "Save game"}</button>
    </form>
  );
}

function PackageRow({ pkg, gameSlug, isNew, onDone }: { pkg: AdminPackage; gameSlug: string; isNew: boolean; onDone?: () => void }): React.JSX.Element {
  const act = useAdminAction();
  const [p, setP] = useState({ id: pkg.id, amount: pkg.amount === null ? "" : String(pkg.amount), name_en: pkg.name_en ?? "", name_ar: pkg.name_ar ?? "", price: pkg.price_dzd === null ? "" : String(pkg.price_dzd), available: pkg.available, position: String(pkg.position) });
  const save = (): void => {
    act.mutate({ action: "savePackage", originalId: isNew ? null : pkg.id, pkg: {
      id: p.id.trim().toLowerCase(), game_slug: gameSlug, amount: toNum(p.amount), name_en: p.name_en, name_ar: p.name_ar,
      price_dzd: toNum(p.price), available: p.available, position: Math.max(0, Number(p.position) || 0),
    } }, { onSuccess: () => { toast.success("Package saved"); onDone?.(); } });
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-3" data-testid={`admin-package-${isNew ? "new" : pkg.id}`}>
      <div className="grid gap-2 sm:grid-cols-[1.2fr_0.8fr_1.2fr_1.2fr_1fr_0.6fr]">
        <Field label="Package ID"><input className={fieldCls} value={p.id} onChange={(e) => { setP({ ...p, id: e.target.value }); }} /></Field>
        <Field label="Amount"><input className={fieldCls} inputMode="numeric" value={p.amount} onChange={(e) => { setP({ ...p, amount: e.target.value }); }} /></Field>
        <Field label="Name (EN, optional)"><input className={fieldCls} value={p.name_en} onChange={(e) => { setP({ ...p, name_en: e.target.value }); }} /></Field>
        <Field label="Name (AR, optional)"><input className={fieldCls} dir="rtl" value={p.name_ar} onChange={(e) => { setP({ ...p, name_ar: e.target.value }); }} /></Field>
        <Field label="Price (DZD, empty = on request)"><input className={fieldCls} inputMode="numeric" aria-label={`Price for ${p.id}`} value={p.price} onChange={(e) => { setP({ ...p, price: e.target.value }); }} /></Field>
        <Field label="Order"><input className={fieldCls} inputMode="numeric" value={p.position} onChange={(e) => { setP({ ...p, position: e.target.value }); }} /></Field>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Toggle label="Available" checked={p.available} onChange={(available) => { setP({ ...p, available }); }} />
        <span className="text-xs text-muted-foreground">{toNum(p.price) === null ? "Price on request" : formatDZD(toNum(p.price) ?? 0, "en")}</span>
        <button type="button" disabled={act.isPending} onClick={save} className="btn-rose ms-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold disabled:opacity-60" data-testid={`button-save-package-${isNew ? "new" : pkg.id}`}><Save className="h-3.5 w-3.5" />{isNew ? "Add package" : "Save"}</button>
        {!isNew && <button type="button" disabled={act.isPending} onClick={() => { if (window.confirm(`Delete package ${pkg.id}? Past orders keep their details.`)) { act.mutate({ action: "deletePackage", id: pkg.id }, { onSuccess: () => { toast.success("Package deleted"); } }); } }} className="btn-outline inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-destructive"><Trash2 className="h-3.5 w-3.5" />Delete</button>}
      </div>
      {act.error !== null && <p role="alert" className="mt-2 text-xs text-destructive">{adminErrorMessage(act.error)}</p>}
    </div>
  );
}

function Products(): React.JSX.Element {
  const store = useAdminStore();
  const del = useAdminAction();
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [addingPkg, setAddingPkg] = useState(0);
  if (store.data === undefined) {
    return <p className="py-10 text-center text-sm text-muted-foreground">{store.isLoading ? "Loading products…" : "Products could not load."}</p>;
  }
  const { games, packages } = store.data;
  const game = adding ? null : games.find((g) => g.slug === selected) ?? null;
  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className="grid content-start gap-2">
        <button type="button" className="btn-rose inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold" onClick={() => { setAdding(true); setSelected(null); }}><Plus className="h-4 w-4" />Add game</button>
        {games.map((g) => (
          <button key={g.slug} type="button" onClick={() => { setSelected(g.slug); setAdding(false); }} data-testid={`admin-game-${g.slug}`}
            className={`grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-3 rounded-2xl border p-2 text-start transition ${selected === g.slug && !adding ? "border-primary bg-secondary" : "border-border bg-card hover:bg-secondary/60"}`}>
            <img src={img(g.image)} alt="" className="h-12 w-10 rounded-lg object-cover" />
            <span className="min-w-0"><span className="block truncate text-sm font-bold text-[hsl(var(--wine))]">{g.name}</span>
              <span className="block text-xs text-muted-foreground">{packages.filter((p) => p.game_slug === g.slug).length} packages · {g.available ? "Visible" : "Hidden"}</span></span>
          </button>
        ))}
      </aside>
      <div className="grid content-start gap-6">
        {adding && <GameForm key="new" initial={EMPTY_GAME} isNew onSaved={(slug) => { setAdding(false); setSelected(slug); }} />}
        {game === null && !adding && <p className="soft-card rounded-3xl p-8 text-center text-sm text-muted-foreground">Choose a game to edit its details, images, packages and prices.</p>}
        {game !== null && (
          <>
            <GameForm key={game.slug} initial={game} isNew={false} onSaved={setSelected} />
            <section className="soft-card rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl">Packages & prices</h2>
                <button type="button" className="btn-outline inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold" onClick={() => { setAddingPkg((n) => n + 1); }}><Plus className="h-4 w-4" />New package</button>
              </div>
              <div className="mt-4 grid gap-3">
                {addingPkg > 0 && <PackageRow key={`new-${addingPkg}`} isNew gameSlug={game.slug} onDone={() => { setAddingPkg(0); }}
                  pkg={{ id: `${game.slug}-`, game_slug: game.slug, amount: null, name_en: null, name_ar: null, price_dzd: null, available: true, position: packages.filter((p) => p.game_slug === game.slug).length }} />}
                {packages.filter((p) => p.game_slug === game.slug).map((p) => <PackageRow key={`${p.id}-${p.price_dzd ?? ""}-${String(p.available)}`} pkg={p} gameSlug={game.slug} isNew={false} />)}
              </div>
            </section>
            <button type="button" disabled={del.isPending} className="btn-outline inline-flex w-fit items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-destructive"
              onClick={() => { if (window.confirm(`Delete ${game.name} and all its packages from the website? Past orders keep their details. To hide it temporarily, untick "Available" instead.`)) { del.mutate({ action: "deleteGame", slug: game.slug }, { onSuccess: () => { setSelected(null); toast.success("Game deleted"); } }); } }}>
              <Trash2 className="h-4 w-4" />Delete game
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminProductsPage(): React.JSX.Element {
  usePageMeta("Products & Prices", "Manage CELESTIA products.", "CELESTIA");
  return (
    <AdminShell title="Products & Prices" subtitle="Add, edit or remove games and packages, update prices, images, descriptions and availability." next="/admin/products">
      <Products />
    </AdminShell>
  );
}
