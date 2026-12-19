"use client";
// The reading settings of the visitor: they stay in this browser (same way as kit/favorites.ts).
import { useCallback, useSyncExternalStore } from "react";

export type ReaderSettings = {
  fit: "width" | "height" | "original"; width: number; turning: "ltr" | "rtl"; background: "theme" | "soft" | "black";
};
export const DEFAULTS: ReaderSettings = { fit: "width", width: 100, turning: "ltr", background: "theme" };

const KEY = "reader:settings";
const EVENT = "template-reader-settings";
let cache: { raw: string | null; value: ReaderSettings } = { raw: null, value: DEFAULTS };

function read(): ReaderSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) {
      const found = JSON.parse(raw || "{}") as Partial<ReaderSettings>;
      const pick = <K extends keyof ReaderSettings>(key: K, allowed: readonly ReaderSettings[K][]) =>
        allowed.includes(found[key] as ReaderSettings[K]) ? (found[key] as ReaderSettings[K]) : DEFAULTS[key];
      const width = Number(found.width);
      cache = {
        raw, value: {
          fit: pick("fit", ["width", "height", "original"]), turning: pick("turning", ["ltr", "rtl"]),
          background: pick("background", ["theme", "soft", "black"]),
          width: Number.isFinite(width) ? Math.min(100, Math.max(40, Math.round(width))) : DEFAULTS.width,
        },
      };
    }
  } catch {
    cache = { raw: null, value: DEFAULTS };
  }
  return cache.value;
}

function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener(EVENT, change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener(EVENT, change);
  };
}

export function useReaderSettings() {
  const settings = useSyncExternalStore(subscribe, read, () => DEFAULTS);
  const change = useCallback((next: Partial<ReaderSettings>) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...read(), ...next }));
    } catch {
      return; // the storage is full or blocked
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { settings, change };
}
