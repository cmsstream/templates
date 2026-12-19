"use client";
// A word with a small arrow that opens a list of links. A native <details>: it works without scripts; this adds
// closing with Escape (focus goes back to the word) and with a click outside or on a link.
import { ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";

export function Dropdown({ label, value, wide = false, children }: { label: string; value?: string; wide?: boolean; children: React.ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const close = () => el.removeAttribute("open");
    const outside = (e: Event) => { if (el.open && !el.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && el.open) { close(); el.querySelector("summary")?.focus(); }
    };
    const link = (e: Event) => { if ((e.target as Element).closest("a")) close(); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    el.addEventListener("click", link);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
      el.removeEventListener("click", link);
    };
  }, []);
  return (
    <details ref={box} className={`xv-dd ${wide ? "xv-dd-wide" : ""}`}>
      <summary>
        <span className="xv-dd-label" dir="auto">{label}</span>
        {value && <b>{value}</b>}
        <ChevronDown size={12} aria-hidden />
      </summary>
      <div className="xv-dd-panel">{children}</div>
    </details>
  );
}
