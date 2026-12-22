"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The "Server" button of the players: one button with a cloud icon that opens the list of servers (embeds with the
// flag of their country, then the direct streams). One button instead of dozens of buttons over the player.
import { useEffect, useRef, useState } from "react";

export type SourceChoice = { key: string; server: string; language?: string; country?: string };

/** The flag of a country code (US, FR, SA, ...), like the public streaming sites (flagsapi.com). */
export function Flag({ code }: { code?: string }) {
  const country = (code || "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) return <span aria-hidden="true" className="inline-block h-3 w-[18px] shrink-0" />;
  return (
    <img
      src={`https://flagsapi.com/${country}/flat/24.png`} alt="" width={18} height={12} loading="lazy" decoding="async"
      className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover"
    />
  );
}

const CloudIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A7 7 0 0 0 4.5 11.5 4 4 0 0 0 5 19h12.5Z" />
  </svg>
);
const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 24 24" className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 5 5L20 7" />
  </svg>
);

/** One "Server" button: the current server with its flag; a click opens the list (placement up: above the button). */
export function SourceMenu({ choices, value, onChange, label, placement = "up", className = "" }: {
  choices: SourceChoice[];
  value: number;
  onChange: (index: number) => void;
  label: string;
  placement?: "up" | "down";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (event: MouseEvent | TouchEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("touchstart", away);
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  const current = choices[value] ?? choices[0];
  if (!current) return null;
  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button" onClick={() => setOpen((was) => !was)} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${current.server}`}
        className="inline-flex min-h-10 max-w-[min(17rem,78vw)] items-center gap-2 rounded-lg border border-white/15 bg-black/75 px-3 text-sm font-semibold text-white shadow-lg backdrop-blur transition-colors hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <CloudIcon />
        <span className="shrink-0">{label}</span>
        <span className="inline-flex min-w-0 items-center gap-1.5 opacity-85">
          <span aria-hidden="true">·</span>
          <Flag code={current.country} />
          <span className="truncate">{current.server}</span>
        </span>
        <ChevronIcon open={open} />
      </button>
      {open && (
        <ul
          role="listbox" aria-label={label}
          className={`absolute left-0 z-40 max-h-[min(22rem,60vh)] w-64 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-white/15 bg-black/95 p-1 text-white shadow-2xl backdrop-blur ${placement === "down" ? "top-full mt-2" : "bottom-full mb-2"}`}
        >
          {choices.map((choice, index) => (
            <li key={choice.key}>
              <button
                type="button" role="option" aria-selected={index === value}
                onClick={() => { onChange(index); setOpen(false); }}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-white ${index === value ? "bg-white/15" : "hover:bg-white/10"}`}
              >
                <Flag code={choice.country} />
                <span className="min-w-0 flex-1 truncate">{choice.server}</span>
                {index === value && <CheckIcon />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
