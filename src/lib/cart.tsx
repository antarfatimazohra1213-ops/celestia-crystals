import { z } from "zod";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { getGame, getPackage, isPriced } from '@/data/catalog';
import type { Game, Package } from '@/data/catalog';
import { STORE } from "@/config";

/* Celestia cart namespace. Only the immediately previous game cart is migrated, once. */
const KEY = "celestia-cart-v1";
const LEGACY_KEY = "lauren-cart-v1";
const MIGRATED_FLAG = "celestia-cart-migrated";

function migrateOnce() {
  try {
    const ls = window.localStorage;
    if (((ls.getItem(MIGRATED_FLAG)) !== null && (ls.getItem(MIGRATED_FLAG)) !== "")) {return;}
    ls.setItem(MIGRATED_FLAG, "1");
    if (ls.getItem(KEY) !== null) {return;}
    const legacy = ls.getItem(LEGACY_KEY);
    if (((legacy) !== null && (legacy) !== "")) {ls.setItem(KEY, legacy);}
  } catch {
    /* storage unavailable */
  }
}

export type CartLine = { game: string; pkg: string; qty: number };
export type ResolvedLine = { key: string; game: Game; pkg: Package; qty: number; unit: number | null; lineTotal: number | null };

export const lineKey = (game: string, pkg: string): string  => `${game}::${pkg}`;

export function removeCartLines(lines: Array<CartLine>, submittedKeys: Iterable<string>): Array<CartLine> {
  const submitted = new Set(submittedKeys);
  if (submitted.size === 0) {return lines;}
  return lines.filter((line) => !submitted.has(lineKey(line.game, line.pkg)));
}

export function persistCartLines(lines: Array<CartLine>, storage: Pick<Storage, "setItem">): void {
  try { storage.setItem(KEY, JSON.stringify(lines)); } catch {
    /* storage unavailable */
  }
}

export const clampQty = (n: number): number  => {
  const v = Math.floor(n);
  if (!Number.isFinite(v)) {return 1;}
  return Math.min(STORE.maxQty, Math.max(1, v));
};

const valid = (game: string, pkg: string): boolean => {
  const found = getGame(game);
  return found !== undefined && getPackage(found, pkg) !== undefined;
};

const storedCartLine = z.object({ game: z.string(), pkg: z.string(), qty: z.coerce.number().default(1) });
function load(): Array<CartLine> {
  migrateOnce();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === null || raw === "") { return []; }
    const items = z.array(z.unknown()).parse(JSON.parse(raw));
    const map = new Map<string, CartLine>();
    for (const candidate of items) {
      const parsed = storedCartLine.safeParse(candidate);
      if (!parsed.success) { continue; }
      const { game, pkg, qty } = parsed.data;
      if (!valid(game, pkg)) { continue; }
      const key = lineKey(game, pkg);
      const previous = map.get(key);
      map.set(key, { game, pkg, qty: clampQty((previous?.qty ?? 0) + clampQty(qty)) });
    }
    return [...map.values()];
  } catch { return []; }
}

type Ctx = {
  lines: Array<ResolvedLine>;
  count: number;
  /* Sum of priced lines only. */
  knownSubtotal: number;
  unpricedCount: number;
  /* Exact total when every line is priced, otherwise null ("To be confirmed"). */
  total: number | null;
  add: (game: string, pkg: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  removeMany: (keys: Array<string>) => void;
  clear: () => void;
};

const CartContext = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }): React.JSX.Element  {
  const [items, setItems] = useState<Array<CartLine>>(() => (typeof window === "undefined" ? [] : load()));
  const itemsRef = useRef(items);

  const commitItems = useCallback((next: Array<CartLine>): void  => {
    itemsRef.current = next;
    setItems(next);
    try { persistCartLines(next, window.localStorage); } catch {
    /* storage unavailable */
  }
  }, []);

  useEffect((): void  => {
    try { window.localStorage.setItem(KEY, JSON.stringify(items)); } catch {
    /* storage unavailable */
  }
  }, [items]);

  useEffect(() => {
    const onStorage = (e: StorageEvent): void  => {
      if (e.key !== KEY) {return;}
      const next = load();
      itemsRef.current = next;
      setItems(next);
    };
    window.addEventListener("storage", onStorage);
    return (): void  =>{  window.removeEventListener("storage", onStorage); };
  }, []);

  const add = useCallback((game: string, pkg: string, qty = 1) => {
    if (!valid(game, pkg)) {return;}
    const prev = itemsRef.current;
    const found = prev.find((l) => l.game === game && l.pkg === pkg);
    const next = found
      ? prev.map((l) => (l === found ? { ...l, qty: clampQty(l.qty + clampQty(qty)) } : l))
      : [...prev, { game, pkg, qty: clampQty(qty) }];
    commitItems(next);
  }, [commitItems]);
  const setQty = useCallback((key: string, qty: number): void  => {
    commitItems(itemsRef.current.map((l) => (lineKey(l.game, l.pkg) === key ? { ...l, qty: clampQty(qty) } : l)));
  }, [commitItems]);
  const remove = useCallback((key: string): void  => {
    commitItems(itemsRef.current.filter((l) => lineKey(l.game, l.pkg) !== key));
  }, [commitItems]);
  const removeMany = useCallback((keys: Array<string>): void  => {
    commitItems(removeCartLines(itemsRef.current, keys));
  }, [commitItems]);
  const clear = useCallback((): void  =>{  commitItems([]); }, [commitItems]);

  const value = useMemo(() => {
    const lines: Array<ResolvedLine> = [];
    for (const l of items) {
      const game = getGame(l.game);
      const pkg = game === undefined ? undefined : getPackage(game, l.pkg);
      if (game === undefined || pkg === undefined) {continue;}
      const unit = isPriced(pkg) ? pkg.priceDzd : null;
      lines.push({ key: lineKey(l.game, l.pkg), game, pkg, qty: l.qty, unit, lineTotal: unit === null ? null : unit * l.qty });
    }
    const knownSubtotal = lines.reduce((s, l) => s + (l.lineTotal ?? 0), 0);
    const unpricedCount = lines.filter((l) => l.lineTotal === null).length;
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      knownSubtotal,
      unpricedCount,
      total: unpricedCount === 0 && lines.length > 0 ? knownSubtotal : null,
      add, setQty, remove, removeMany, clear,
    };
  }, [items, add, setQty, remove, removeMany, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): Ctx  {
  const ctx = useContext(CartContext);
  if (!ctx) {throw new Error("useCart must be used inside CartProvider");}
  return ctx;
}
