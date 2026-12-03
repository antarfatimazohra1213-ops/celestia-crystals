import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminShell, Field, fieldCls } from "@/components/admin/admin-shell";
import { adminErrorMessage, useAdminAction, useAdminStore } from "@/lib/admin-client";
import type { AdminDiscount, AdminStore } from "@/lib/admin-client";
import { isDiscountLive } from "@/lib/catalog-merge";
import { formatDZD, usePageMeta } from "@/lib/format";

const toLocal = (iso: string | null): string => {
  if (iso === null) { return ""; }
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
const fromLocal = (v: string): string | null => (v === "" ? null : new Date(v).toISOString());

function DiscountForm({ store, initial, onDone }: { store: AdminStore; initial: AdminDiscount | null; onDone: () => void }): React.JSX.Element {
  const act = useAdminAction();
  const [d, setD] = useState({
    package_id: initial?.package_id ?? "", price: initial === null ? "" : String(initial.sale_price_dzd),
    title_en: initial?.title_en ?? "", title_ar: initial?.title_ar ?? "", detail_en: initial?.detail_en ?? "", detail_ar: initial?.detail_ar ?? "",
    starts: toLocal(initial?.starts_at ?? null), ends: toLocal(initial?.ends_at ?? null), active: initial?.active ?? true,
  });
  const pkg = store.packages.find((p) => p.id === d.package_id);
  return (
    <form className="soft-card grid gap-4 rounded-3xl p-5 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      act.mutate({ action: "saveDiscount", id: initial?.id ?? null, discount: {
        package_id: d.package_id, sale_price_dzd: Number(d.price), title_en: d.title_en, title_ar: d.title_ar,
        detail_en: d.detail_en, detail_ar: d.detail_ar, starts_at: fromLocal(d.starts), ends_at: fromLocal(d.ends), active: d.active,
      } }, { onSuccess: () => { toast.success("Offer saved"); onDone(); } });
    }}>
      <h2 className="text-xl sm:col-span-2">{initial === null ? "New offer" : "Edit offer"}</h2>
      <Field label="Package">
        <select required className={fieldCls} value={d.package_id} onChange={(e) => { setD({ ...d, package_id: e.target.value }); }}>
          <option value="">Choose a package…</option>
          {store.games.map((g) => (
            <optgroup key={g.slug} label={g.name}>
              {store.packages.filter((p) => p.game_slug === g.slug).map((p) => <option key={p.id} value={p.id}>{p.name_en ?? `${p.amount ?? ""} ${g.currency_en}`} — {p.price_dzd === null ? "price on request" : formatDZD(p.price_dzd, "en")}</option>)}
            </optgroup>
          ))}
        </select>
      </Field>
      <Field label={`Promotional price (DZD)${pkg === undefined || pkg.price_dzd === null ? "" : ` — regular ${formatDZD(pkg.price_dzd, "en")}`}`}><input required inputMode="numeric" className={fieldCls} value={d.price} onChange={(e) => { setD({ ...d, price: e.target.value.replaceAll(/\D/gu, "") }); }} /></Field>
      <Field label="Offer title (English)"><input required className={fieldCls} value={d.title_en} onChange={(e) => { setD({ ...d, title_en: e.target.value }); }} /></Field>
      <Field label="Offer title (Arabic)"><input dir="rtl" className={fieldCls} value={d.title_ar} onChange={(e) => { setD({ ...d, title_ar: e.target.value }); }} /></Field>
      <Field label="Details (English)"><input className={fieldCls} value={d.detail_en} onChange={(e) => { setD({ ...d, detail_en: e.target.value }); }} /></Field>
      <Field label="Details (Arabic)"><input dir="rtl" className={fieldCls} value={d.detail_ar} onChange={(e) => { setD({ ...d, detail_ar: e.target.value }); }} /></Field>
      <Field label="Starts (optional)"><input type="datetime-local" className={fieldCls} value={d.starts} onChange={(e) => { setD({ ...d, starts: e.target.value }); }} /></Field>
      <Field label="Ends (optional)"><input type="datetime-local" className={fieldCls} value={d.ends} onChange={(e) => { setD({ ...d, ends: e.target.value }); }} /></Field>
      <label className="inline-flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4" checked={d.active} onChange={(e) => { setD({ ...d, active: e.target.checked }); }} />Offer switched on</label>
      {act.error !== null && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive sm:col-span-2">{adminErrorMessage(act.error)}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={act.isPending} className="btn-rose rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60">{act.isPending ? "Saving…" : "Save offer"}</button>
        <button type="button" onClick={onDone} className="btn-outline rounded-full px-6 py-3 text-sm font-bold">Cancel</button>
      </div>
    </form>
  );
}

function Discounts(): React.JSX.Element {
  const store = useAdminStore();
  const del = useAdminAction();
  const [editing, setEditing] = useState<AdminDiscount | "new" | null>(null);
  if (store.data === undefined) {
    return <p className="py-10 text-center text-sm text-muted-foreground">{store.isLoading ? "Loading…" : "Offers could not load."}</p>;
  }
  const data = store.data;
  const now = new Date();
  const describe = (id: string): string => {
    const p = data.packages.find((x) => x.id === id);
    const g = data.games.find((x) => x.slug === p?.game_slug);
    return p === undefined ? id : `${g?.name ?? ""} · ${p.name_en ?? `${p.amount ?? ""} ${g?.currency_en ?? ""}`}`;
  };
  return (
    <div className="grid gap-4">
      {editing === null
        ? <button type="button" className="btn-rose inline-flex w-fit items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold" onClick={() => { setEditing("new"); }}><Plus className="h-4 w-4" />New offer</button>
        : <DiscountForm key={editing === "new" ? "new" : editing.id} store={data} initial={editing === "new" ? null : editing} onDone={() => { setEditing(null); }} />}
      {data.discounts.length === 0 && <p className="soft-card rounded-3xl p-8 text-center text-sm text-muted-foreground">No offers yet. Live offers appear on the homepage and the Offers page, and replace the package price.</p>}
      {data.discounts.map((d) => {
        const live = isDiscountLive(d, now);
        const regular = data.packages.find((p) => p.id === d.package_id)?.price_dzd ?? null;
        return (
          <article key={d.id} className="soft-card grid gap-3 rounded-3xl p-5 sm:grid-cols-[minmax(0,1fr)_auto]" data-testid={`admin-discount-${d.id}`}>
            <div className="min-w-0">
              <p className="font-bold text-[hsl(var(--wine))]">{d.title_en}</p>
              <p className="text-sm text-muted-foreground">{describe(d.package_id)}</p>
              <p className="mt-1 text-sm"><strong>{formatDZD(d.sale_price_dzd, "en")}</strong>{regular !== null && <s className="ms-2 text-muted-foreground">{formatDZD(regular, "en")}</s>}</p>
              <p className="mt-1 text-xs text-muted-foreground">{d.starts_at === null ? "Starts now" : `From ${new Date(d.starts_at).toLocaleString("en-GB")}`} · {d.ends_at === null ? "no end date" : `until ${new Date(d.ends_at).toLocaleString("en-GB")}`}</p>
            </div>
            <div className="flex flex-wrap items-start gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${live ? "bg-emerald-100 text-emerald-900" : "bg-secondary text-muted-foreground"}`}>{live ? "Live" : d.active ? "Scheduled / ended" : "Off"}</span>
              <button type="button" className="btn-outline rounded-full px-4 py-1.5 text-xs font-bold" onClick={() => { setEditing(d); }}>Edit</button>
              <button type="button" disabled={del.isPending} aria-label="Delete offer" className="btn-outline grid h-8 w-8 place-items-center rounded-full text-destructive"
                onClick={() => { if (window.confirm("Delete this offer?")) { del.mutate({ action: "deleteDiscount", id: d.id }, { onSuccess: () => { toast.success("Offer deleted"); } }); } }}><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function AdminDiscountsPage(): React.JSX.Element {
  usePageMeta("Discounts", "Manage CELESTIA offers.", "CELESTIA");
  return (
    <AdminShell title="Discounts" subtitle="Create promotional prices and offers, with optional start and end dates." next="/admin/discounts">
      <Discounts />
    </AdminShell>
  );
}
