"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Favorites of the visitor: they stay in this browser (no accounts).
import { useCallback, useSyncExternalStore } from "react";

export type Favorite = { id: string; title: string; poster: string; added: string };

const KEY = "lists:favorites";
const EVENT = "kit-favorites";
const MAX = 500;
let cache: { raw: string | null; list: Favorite[] } = { raw: null, list: [] };

function read(): Favorite[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) cache = { raw, list: JSON.parse(raw || "[]") };
  } catch {
    cache = { raw: null, list: [] };
  }
  return Array.isArray(cache.list) ? cache.list : [];
}

function subscribe(change: () => void) {
  window.addEventListener("storage", change); // other tabs
  window.addEventListener(EVENT, change); // this tab
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener(EVENT, change);
  };
}

const empty: Favorite[] = [];

export function useFavorites() {
  const list = useSyncExternalStore(subscribe, read, () => empty);
  const toggle = useCallback((item: Omit<Favorite, "added">) => {
    const now = read();
    const next = now.some((f) => f.id === item.id)
      ? now.filter((f) => f.id !== item.id)
      : [{ ...item, added: new Date().toISOString() }, ...now].slice(0, MAX);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      return; // the storage is full or blocked
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  const has = useCallback((id: string) => list.some((f) => f.id === id), [list]);
  return { favorites: list, toggle, has };
}
