"use client";
import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useSite } from "@/components/site-context";

const KEY = "app:wide-player";

/** Wide player: the right column goes below the player. The choice stays in this browser. */
export function WideToggle() {
  const { w } = useSite();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    try { setWide(localStorage.getItem(KEY) === "1"); } catch { /* no storage */ }
  }, []);
  useEffect(() => {
    document.querySelector<HTMLElement>(".watch")?.setAttribute("data-wide", String(wide));
  }, [wide]);
  const label = wide ? w.normalMode : w.wideMode;
  const Icon = wide ? Minimize2 : Maximize2;
  return (
    <button type="button" aria-pressed={wide} title={label}
      onClick={() => { setWide(!wide); try { localStorage.setItem(KEY, wide ? "0" : "1"); } catch { /* no storage */ } }}
      className="hidden min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold hover:bg-secondary lg:inline-flex">
      <Icon size={16} aria-hidden="true" />{label}
    </button>
  );
}
