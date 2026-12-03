import { useState } from "react";
import { Upload } from "lucide-react";
import { img, STORE_IMAGE_KEYS } from "@/config";
import { adminErrorMessage, uploadAdminImage } from "@/lib/admin-client";
import { fieldCls, labelCls } from "./admin-shell";

/* Choose a built-in CELESTIA artwork or upload a new image; reports either an asset key or an uploaded media path. */
export function ImagePicker({ value, onChange, onUploaded, label = "Image" }: {
  value: string; onChange: (value: string) => void; onUploaded?: (objectPath: string) => void; label?: string;
}): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const builtin = STORE_IMAGE_KEYS.includes(value);
  return (
    <div className={labelCls}>
      <span>{label}</span>
      <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-start gap-3">
        {value === "" ? <span className="aspect-[4/5] w-20 rounded-xl bg-secondary" /> : <img src={img(value)} alt="" className="aspect-[4/5] w-20 rounded-xl object-cover" />}
        <div className="grid gap-2 font-normal">
          <select className={fieldCls} aria-label={`${label}: built-in artwork`} value={builtin ? value : ""} onChange={(e) => { if (e.target.value !== "") { onChange(e.target.value); } }}>
            <option value="">{builtin ? "Built-in artwork" : "Uploaded image (choose built-in to replace)"}</option>
            {STORE_IMAGE_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
          <label className="btn-outline inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold">
            <Upload className="h-4 w-4" />{busy ? "Uploading…" : "Upload image"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file === undefined) { return; }
                setBusy(true); setError("");
                void (async (): Promise<void> => {
                  try {
                    const r = await uploadAdminImage(file);
                    onChange(r.url);
                    onUploaded?.(r.objectPath);
                  } catch (error_) {
                    setError(adminErrorMessage(error_ instanceof Error ? error_ : null));
                  } finally {
                    setBusy(false);
                  }
                })();
              }} />
          </label>
          {error !== "" && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
      </div>
    </div>
  );
}
