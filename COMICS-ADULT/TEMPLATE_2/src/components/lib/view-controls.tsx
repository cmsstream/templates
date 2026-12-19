"use client";
// Poster size (kept in this browser, applied as a CSS variable) and page size (in the address).
import { LayoutGrid } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import { PER_PAGE } from "@/lib/params";
import type { MyWords } from "@/lib/words";
import { Menu } from "./menu";

const KEY = "lb:poster";
const EVENT = "lb-poster";
const MIN = 110, MAX = 260, DEFAULT = 150;

const read = () => {
  try {
    const value = Number(localStorage.getItem(KEY));
    return value >= MIN && value <= MAX ? value : DEFAULT;
  } catch {
    return DEFAULT;
  }
};
const subscribe = (change: () => void) => {
  window.addEventListener(EVENT, change);
  window.addEventListener("storage", change);
  return () => { window.removeEventListener(EVENT, change); window.removeEventListener("storage", change); };
};

function Fields({ w, showPer }: { w: MyWords; showPer: boolean }) {
  const size = useSyncExternalStore(subscribe, read, () => DEFAULT);
  const router = useRouter();
  const path = usePathname();
  const search = useSearchParams();
  const per = Number(search.get("per")) || 36;

  const change = useCallback((value: number) => {
    document.documentElement.style.setProperty("--poster-w", `${value}px`);
    try { localStorage.setItem(KEY, String(value)); } catch { /* the choice stays for this page */ }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  function setPer(value: string) {
    const next = new URLSearchParams(search.toString());
    next.set("per", value);
    next.delete("page");
    router.push(`${path}?${next}`);
  }

  return (
    <>
      <label className="lb-field-inline">
        <span className="lb-visually-hidden">{w.posterSize}</span>
        <LayoutGrid size={14} aria-hidden="true" />
        <input type="range" min={MIN} max={MAX} step={10} value={size} onChange={(e) => change(Number(e.target.value))}
          aria-label={w.posterSize} className="lb-range" />
      </label>
      {showPer && (
        <label className="lb-field-inline">
          <span className="lb-field-text">{w.pageSize}</span>
          <select value={PER_PAGE.includes(per) ? per : 36} onChange={(e) => setPer(e.target.value)} className="lb-select" aria-label={w.pageSize}>
            {PER_PAGE.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
    </>
  );
}

/** Wide screens: the controls sit in the toolbar. Narrow screens: they are in a "view" menu. */
export function ViewControls({ w, showPer = true }: { w: MyWords; showPer?: boolean }) {
  return (
    <>
      <div className="lb-view-inline"><Fields w={w} showPer={showPer} /></div>
      <Menu label={w.view} icon={<LayoutGrid size={18} aria-hidden="true" />} kind="panel" className="lb-view-menu" panelClassName="lb-view-panel">
        <Fields w={w} showPer={showPer} />
      </Menu>
    </>
  );
}
