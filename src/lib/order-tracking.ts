import { z } from "zod";
export type SavedOrderTrackingLink = {
  reference: string;
  token: string;
  savedAt: string;
};

type StorageLike = Pick<Storage, "getItem" | "setItem">;
const STORAGE_KEY = "celestia-order-tracking-v1";
const MAX_SAVED_ORDERS = 30;
const REFERENCE_PATTERN = /^CEL-[A-F0-9]{16,20}$/u;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,64}$/u;

const savedLinkSchema = z.object({
  reference: z.string().regex(REFERENCE_PATTERN),
  token: z.string().regex(TOKEN_PATTERN),
  savedAt: z.string().refine((value) => Number.isFinite(Date.parse(value))),
});

function getStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readSavedOrderTrackingLinks(storage: StorageLike | null = getStorage()): Array<SavedOrderTrackingLink> {
  if (!storage) {return [];}
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    const entries = z.array(z.unknown()).parse(parsed);
    return entries.flatMap((entry) => {
      const result = savedLinkSchema.safeParse(entry);
      return result.success ? [result.data] : [];
    }).slice(0, MAX_SAVED_ORDERS);
  } catch {
    return [];
  }
}

export function saveOrderTrackingLink(
  reference: string,
  token: string,
  storage: StorageLike | null = getStorage(),
): Array<SavedOrderTrackingLink> {
  if (!storage || !REFERENCE_PATTERN.test(reference) || !TOKEN_PATTERN.test(token)) {
    return readSavedOrderTrackingLinks(storage);
  }
  const entry: SavedOrderTrackingLink = {
    reference,
    token,
    savedAt: new Date().toISOString(),
  };
  const next = [
    entry,
    ...readSavedOrderTrackingLinks(storage).filter((item) => item.reference !== reference),
  ].slice(0, MAX_SAVED_ORDERS);
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return readSavedOrderTrackingLinks(storage);
  }
  return next;
}

export function removeSavedOrderTrackingLink(
  reference: string,
  storage: StorageLike | null = getStorage(),
): Array<SavedOrderTrackingLink> {
  if (!storage) {return [];}
  const next = readSavedOrderTrackingLinks(storage).filter((item) => item.reference !== reference);
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return readSavedOrderTrackingLinks(storage);
  }
  return next;
}
