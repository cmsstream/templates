"use client";
import Link from "@/components/link";
import { Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { PublisherMark } from "@/components/cover";
import { useSite } from "@/components/site-context";
import { useWords } from "@/components/use-words";
import { loadSuggest, type Suggestions } from "@/lib/load-suggest";

/** The wide pill search of the top bar. It is a GET form to /search; the panel is only a help. */
export function SearchBar({ initial = "", id = "q" }: { initial?: string; id?: string }) {
  const { t, w } = useWords();
  const { site } = useSite();
  const [text, setText] = useState(initial);
  const [found, setFound] = useState<Suggestions | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useId();

  useEffect(() => {
    const q = text.trim();
    if (q.length < 2 || !site) return;
    const control = new AbortController();
    const timer = setTimeout(() => {
      loadSuggest(site, q, control.signal).then((data) => setFound(data)).catch(() => {});
    }, 220);
    return () => { clearTimeout(timer); control.abort(); };
  }, [text, site]);

  const empty = !found || (!found.series.length && !found.publishers.length);
  const shown = open && text.trim().length >= 2 && found !== null && !empty;

  function move(event: React.KeyboardEvent) {
    const links = [...(box.current?.querySelectorAll<HTMLElement>("[data-hit]") ?? [])];
    const at = links.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Escape") { setOpen(false); input.current?.focus(); return; }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" || !links.length) return;
    event.preventDefault();
    const next = event.key === "ArrowDown" ? at + 1 : at - 1;
    if (next < 0) input.current?.focus(); else links[Math.min(next, links.length - 1)].focus();
  }

  return (
    <div ref={box} className="relative min-w-0 flex-1" onKeyDown={move}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node | null)) setOpen(false); }}>
      <form action="/search" role="search" className="flex items-center rounded-full border border-border bg-secondary ps-4 pe-1 focus-within:ring-2 focus-within:ring-[var(--brand)]">
        <Search size={18} className="shrink-0 text-muted-foreground" aria-hidden="true" />
        <label htmlFor={id} className="sr-only">{t.searchFor}</label>
        <input ref={input} id={id} name="q" type="search" value={text} autoComplete="off" enterKeyHint="search" maxLength={80}
          placeholder={t.searchFor} aria-expanded={shown} aria-controls={panel}
          onChange={(e) => { setText(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground" />
        {text && (
          <button type="button" aria-label={t.close} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-card"
            onClick={() => { setText(""); setFound(null); input.current?.focus(); }}>
            <X size={16} aria-hidden="true" />
          </button>
        )}
        <button className="kit-button !min-h-9 shrink-0 !rounded-full !px-4 text-sm">{t.find}</button>
      </form>
      <div id={panel} hidden={!shown} className="gc-panel absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto p-2">
        {found && found.series.length > 0 && (
          <div role="group" aria-label={w.series}>
            <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{w.series}</p>
            {found.series.map((s) => (
              <Link key={s.id} data-hit href={`/title/${s.id}`} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-secondary">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures */}
                {s.cover ? <img src={s.cover} alt="" width={36} height={54} loading="lazy" className="h-[54px] w-9 shrink-0 rounded-md object-cover" /> : <span className="h-[54px] w-9 shrink-0 rounded-md bg-secondary" />}
                <span className="min-w-0"><span className="block truncate font-semibold" dir="auto">{s.name}</span>
                  {s.maker && <span className="block truncate text-xs text-muted-foreground">{s.maker}</span>}</span>
              </Link>
            ))}
          </div>
        )}
        {found && found.publishers.length > 0 && (
          <div role="group" aria-label={w.publishers}>
            <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{w.publishers}</p>
            {found.publishers.map((p) => (
              <Link key={p.id} data-hit href={`/publisher/${p.id}`} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-secondary">
                <PublisherMark name={p.name} logo={p.image} /><span className="truncate font-semibold" dir="auto">{p.name}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
