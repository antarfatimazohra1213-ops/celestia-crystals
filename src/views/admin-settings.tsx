import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminOrderEmailSettings from "@/components/admin-order-email-settings";
import AdminOrderPaymentSettings from "@/components/admin-order-payment-settings";
import { AdminShell, Field, fieldCls } from "@/components/admin/admin-shell";
import { adminErrorMessage, useAdminAction, useAdminStore } from "@/lib/admin-client";
import type { AdminStore } from "@/lib/admin-client";
import { usePageMeta } from "@/lib/format";

function SettingsForm({ initial }: { initial: AdminStore["settings"] }): React.JSX.Element {
  const save = useAdminAction();
  const [s, setS] = useState(initial);
  const [rates, setRates] = useState(Object.entries(initial.exchangeRates).map(([code, rate]) => ({ code, rate: String(rate) })));
  const set = (patch: Partial<AdminStore["settings"]>): void => { setS((cur) => ({ ...cur, ...patch })); };
  const submit = (): void => {
    const exchange: Record<string, number> = {};
    for (const r of rates) {
      const code = r.code.trim().toUpperCase();
      const rate = Number(r.rate);
      if (code !== "" && Number.isFinite(rate) && rate > 0) { exchange[code] = rate; }
    }
    save.mutate({ action: "saveSettings", settings: {
      store_name: s.storeName, currency: s.currency, exchange_rates: exchange, whatsapp_number: s.whatsappNumber,
      whatsapp_display: s.whatsappDisplay, instagram_url: s.instagramUrl, facebook_url: s.facebookUrl,
      messenger_url: s.messengerUrl, contact_email: s.contactEmail,
    } }, { onSuccess: () => { toast.success("Settings saved"); } });
  };
  return (
    <form className="grid gap-6" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <section className="soft-card grid gap-4 rounded-3xl p-5 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">Store</h2>
        <Field label="Store name"><input className={fieldCls} value={s.storeName} onChange={(e) => { set({ storeName: e.target.value }); }} /></Field>
        <Field label="Base currency (prices are entered in this currency)"><input className={fieldCls} value={s.currency} maxLength={3} onChange={(e) => { set({ currency: e.target.value.toUpperCase() }); }} /></Field>
      </section>
      <section className="soft-card rounded-3xl p-5">
        <h2 className="text-xl">Exchange rates</h2>
        <p className="mt-1 text-sm text-muted-foreground">How much 1 {s.currency} is worth in another currency. Customers see approximate converted prices next to each priced package.</p>
        <div className="mt-4 grid gap-2">
          {rates.map((r, i) => (
            <div key={i} className="grid grid-cols-[6rem_minmax(0,1fr)_auto] items-end gap-2">
              <Field label="Currency"><input className={fieldCls} aria-label={`Currency code ${i + 1}`} value={r.code} maxLength={3} placeholder="EUR" onChange={(e) => { setRates(rates.map((x, j) => (j === i ? { ...x, code: e.target.value.toUpperCase() } : x))); }} /></Field>
              <Field label={`1 ${s.currency} =`}><input className={fieldCls} aria-label={`Rate ${i + 1}`} inputMode="decimal" value={r.rate} placeholder="0.0068" onChange={(e) => { setRates(rates.map((x, j) => (j === i ? { ...x, rate: e.target.value } : x))); }} /></Field>
              <button type="button" aria-label="Remove rate" className="btn-outline grid h-11 w-11 place-items-center rounded-full" onClick={() => { setRates(rates.filter((_, j) => j !== i)); }}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        <button type="button" className="btn-outline mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold" onClick={() => { setRates([...rates, { code: "", rate: "" }]); }}><Plus className="h-4 w-4" />Add currency</button>
      </section>
      <section className="soft-card grid gap-4 rounded-3xl p-5 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">Contact links</h2>
        <Field label="WhatsApp number (international, digits only)"><input className={fieldCls} value={s.whatsappNumber} onChange={(e) => { set({ whatsappNumber: e.target.value.replaceAll(/\D/gu, "") }); }} /></Field>
        <Field label="WhatsApp number as shown"><input className={fieldCls} value={s.whatsappDisplay} onChange={(e) => { set({ whatsappDisplay: e.target.value }); }} /></Field>
        <Field label="Instagram link"><input className={fieldCls} value={s.instagramUrl ?? ""} placeholder="https://" onChange={(e) => { set({ instagramUrl: e.target.value }); }} /></Field>
        <Field label="Facebook link"><input className={fieldCls} value={s.facebookUrl ?? ""} placeholder="https://" onChange={(e) => { set({ facebookUrl: e.target.value }); }} /></Field>
        <Field label="Messenger link"><input className={fieldCls} value={s.messengerUrl ?? ""} placeholder="https://" onChange={(e) => { set({ messengerUrl: e.target.value }); }} /></Field>
        <Field label="Contact email"><input className={fieldCls} type="email" value={s.contactEmail ?? ""} onChange={(e) => { set({ contactEmail: e.target.value }); }} /></Field>
      </section>
      {save.error !== null && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{adminErrorMessage(save.error)}</p>}
      <button type="submit" disabled={save.isPending} className="btn-rose justify-self-start rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60">{save.isPending ? "Saving…" : "Save settings"}</button>
    </form>
  );
}

export default function AdminSettingsPage(): React.JSX.Element {
  usePageMeta("Store settings", "CELESTIA store settings.", "CELESTIA");
  const store = useAdminStore();
  return (
    <AdminShell title="Settings" subtitle="Currency, exchange rates, contact links, payments and email." next="/admin/settings">
      {store.data === undefined ? <p className="py-10 text-center text-sm text-muted-foreground">{store.isLoading ? "Loading…" : "Settings could not load."}</p> : <SettingsForm initial={store.data.settings} />}
      <AdminOrderPaymentSettings />
      <AdminOrderEmailSettings />
    </AdminShell>
  );
}
