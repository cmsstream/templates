"use client";
// The search of the toolbar: a real GET form to /search, plus a menu of instant results (arrows, Enter, Escape).
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { fill } from "@/lib/params";
import type { MyWords } from "@/lib/words";

type Hit = { href: string; label: string; sub: string; image: string; group: "series" | "publishers" };
type Found = { series: { id: string; name: string; year: number | null; cover: string; maker: string }[]; publishers: { id: string; name: string; image: string }[] };

export function InstantSearch({ w, t, initial = "" }: { w: MyWords; t: { search: string; close: string }; initial?: string }) {
  const router = useRouter();
  const [text, setText] = useState(initial);
  const [found, setFound] = useState<Found | null>(null);
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false); // phone: the field is hidden until the visitor taps the icon
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useId();

  useEffect(() => {
    const query = text.trim();
    if (query.length < 2 || !open) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/library/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => { setFound(data); setActive(-1); })
        .catch(() => undefined);
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [text, open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) { setOpen(false); setCompact(false); }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const query = text.trim();
  const hits: Hit[] = query.length < 2 || !found ? [] : [
    ...found.series.map((s) => ({ href: `/title/${s.id}`, label: s.name, sub: [s.year, s.maker].filter(Boolean).join(" · "), image: s.cover, group: "series" as const })),
    ...found.publishers.map((p) => ({ href: `/library/${p.id}`, label: p.name, sub: "", image: p.image, group: "publishers" as const })),
  ];
  const all = `/search?q=${encodeURIComponent(query)}`;
  const items = [...hits.map((h) => h.href), ...(hits.length ? [all] : [])];
  const showMenu = open && query.length >= 2 && !!found;

  function keys(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      if (open || compact) { event.preventDefault(); event.stopPropagation(); }
      setOpen(false); setCompact(false);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!items.length) return;
      event.preventDefault();
      setOpen(true);
      setActive((a) => {
        const next = a + (event.key === "ArrowDown" ? 1 : -1);
        return next >= items.length ? 0 : next < 0 ? items.length - 1 : next;
      });
    } else if (event.key === "Enter" && active >= 0 && active < items.length) {
      event.preventDefault();
      setOpen(false); setCompact(false);
      router.push(items[active]);
    }
  }

  return (
    <form ref={root} action="/search" method="get" role="search" className="lb-search" data-compact={compact} onKeyDown={keys}>
      <button type="button" className="lb-ib lb-search-open" aria-label={t.search} onClick={() => { setCompact(true); setOpen(true); setTimeout(() => input.current?.focus(), 0); }}>
        <Search size={20} aria-hidden="true" />
      </button>
      <div className="lb-search-field">
        <Search size={16} aria-hidden="true" className="lb-search-icon" />
        <input
          ref={input} name="q" type="search" value={text} placeholder={w.searchLibrary} aria-label={t.search} autoComplete="off" enterKeyHint="search"
          role="combobox" aria-expanded={showMenu} aria-controls={list} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${list}-${active}` : undefined}
          onChange={(event) => { setText(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        />
        <button type="button" className="lb-search-close lb-ib" aria-label={t.close} onClick={() => { setCompact(false); setOpen(false); }}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div id={list} role="listbox" aria-label={t.search} className="lb-suggest" hidden={!showMenu}>
        {showMenu && hits.length === 0 && <p className="lb-suggest-empty">{w.noSuggestions}</p>}
        {(["series", "publishers"] as const).map((group) => {
          const rows = hits.filter((h) => h.group === group);
          return rows.length ? (
            <div key={group} role="presentation">
              <p className="lb-suggest-label" role="presentation">{group === "series" ? w.series : w.publishers}</p>
              {rows.map((row) => {
                const index = items.indexOf(row.href);
                return (
                  <a key={row.href} id={`${list}-${index}`} role="option" aria-selected={active === index} href={row.href} className="lb-suggest-row"
                    onClick={() => { setOpen(false); setCompact(false); }}>
                    <span className={group === "series" ? "lb-suggest-pic" : "lb-suggest-pic lb-square"}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {row.image && <img src={row.image} alt="" width={28} height={group === "series" ? 42 : 28} loading="lazy" />}
                    </span>
                    <span className="lb-suggest-text"><span dir="auto">{row.label}</span>{row.sub && <small>{row.sub}</small>}</span>
                  </a>
                );
              })}
            </div>
          ) : null;
        })}
        {hits.length > 0 && (
          <a id={`${list}-${items.length - 1}`} role="option" aria-selected={active === items.length - 1} href={all} className="lb-suggest-row lb-suggest-all"
            onClick={() => { setOpen(false); setCompact(false); }}>
            {fill(w.seeAllResults, { q: query })}
          </a>
        )}
      </div>
    </form>
  );
}
