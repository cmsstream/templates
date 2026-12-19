"use client";
// The last titles that the visitor opened: they stay in this browser (the same way as kit/favorites.ts).
import { useCallback, useSyncExternalStore } from "react";

export type Seen = { id: string; title: string; poster: string; path: string; unit?: string; at: string };

const KEY = "lists:history";
const EVENT = "template-history";
const MAX = 200;
const empty: Seen[] = [];
let cache: { raw: string | null; list: Seen[] } = { raw: null, list: [] };

function read(): Seen[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) {
      const found = JSON.parse(raw || "[]");
      cache = { raw, list: Array.isArray(found) ? found : [] };
    }
  } catch {
    cache = { raw: null, list: [] };
  }
  return cache.list;
}

function write(list: Seen[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    return; // the storage is full or blocked
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener(EVENT, change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener(EVENT, change);
  };
}

export function useHistory() {
  const history = useSyncExternalStore(subscribe, read, () => empty);
  const add = useCallback((item: Omit<Seen, "at">) => {
    write([{ ...item, at: new Date().toISOString() }, ...read().filter((s) => s.id !== item.id)].slice(0, MAX));
  }, []);
  const clear = useCallback(() => write([]), []);
  return { history, add, clear };
}
