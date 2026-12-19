"use client";
// The reading settings of the visitor. They stay in this browser (like the favorites of the kit).
import { useCallback, useSyncExternalStore } from "react";

export const LAYOUTS = ["single", "double", "continuous"] as const;
export const SCALES = ["width", "height", "screen", "original"] as const;
export const DIRECTIONS = ["ltr", "rtl"] as const;
export const BACKGROUNDS = ["theme", "black", "gray", "white"] as const;

export type ReaderSettings = {
  layout: (typeof LAYOUTS)[number]; scale: (typeof SCALES)[number]; direction: (typeof DIRECTIONS)[number]; background: (typeof BACKGROUNDS)[number];
};

const DEFAULTS: ReaderSettings = { layout: "single", scale: "screen", direction: "ltr", background: "theme" };
const KEY = "lb:reader";
const EVENT = "lb-reader";
let cache: { raw: string | null; value: ReaderSettings } = { raw: null, value: DEFAULTS };

const pick = <T extends string>(list: readonly T[], value: unknown, fallback: T): T => (list.includes(value as T) ? (value as T) : fallback);

function read(): ReaderSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) {
      const data = JSON.parse(raw || "{}");
      cache = {
        raw, value: {
          layout: pick(LAYOUTS, data.layout, DEFAULTS.layout), scale: pick(SCALES, data.scale, DEFAULTS.scale),
          direction: pick(DIRECTIONS, data.direction, DEFAULTS.direction), background: pick(BACKGROUNDS, data.background, DEFAULTS.background),
        },
      };
    }
  } catch {
    cache = { raw: null, value: DEFAULTS };
  }
  return cache.value;
}

const subscribe = (change: () => void) => {
  window.addEventListener("storage", change);
  window.addEventListener(EVENT, change);
  return () => { window.removeEventListener("storage", change); window.removeEventListener(EVENT, change); };
};

export function useReaderSettings() {
  const settings = useSyncExternalStore(subscribe, read, () => DEFAULTS);
  const change = useCallback(<K extends keyof ReaderSettings>(key: K, value: ReaderSettings[K]) => {
    try { localStorage.setItem(KEY, JSON.stringify({ ...read(), [key]: value })); } catch { return; }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { settings, change };
}
