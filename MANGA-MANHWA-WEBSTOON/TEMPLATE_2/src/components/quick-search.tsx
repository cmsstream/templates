"use client";
// The search panel: a large dialog with live results. It opens with Ctrl+K or a click on the search field of the top bar.
// Without JavaScript the field of the top bar is a normal GET form to /search.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";
import { CountryTag } from "@/components/ui";

type Hit = { id: string; name: string; cover: string; year: number | null; kind: string; country: string; count: number | null };

export function QuickSearch() {
  const { t, language } = useSite();
  const w = myWords(language);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [state, setState] = useState<"idle" | "busy" | "down">("idle");

  const open = useCallback(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    input.current?.focus();
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      setState("busy");
      try {
        const answer = await fetch(`/api/quick?q=${encodeURIComponent(q.trim())}`, { signal: stop.signal });
        const data = await answer.json();
        setHits(data.items ?? []);
        setState(data.down ? "down" : "idle");
      } catch {
        if (!stop.signal.aborted) setState("down");
      }
    }, 220);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [q]);

  const shown = q.trim().length < 2 ? [] : hits;

  return (
    <>
      <form action="/search" role="search" className="min-w-0 flex-1 sm:max-w-md sm:ms-auto">
        <label className="relative block">
          <span className="sr-only">{t.search}</span>
          <Search size={15} aria-hidden="true" className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input name="q" type="search" autoComplete="off" placeholder={w.quickHint} onClick={open} className="dex-field ps-8 pe-14" />
          <kbd className="pointer-events-none absolute end-2 top-1/2 hidden -translate-y-1/2 rounded border border-border px-1 text-[10px] text-muted-foreground sm:block">Ctrl K</kbd>
        </label>
      </form>
      <dialog ref={dialog} className="dex-dialog" aria-label={t.search}
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        <form action="/search" role="search" className="flex items-center gap-2 border-b border-border p-2.5">
          <Search size={16} aria-hidden="true" className="ms-1 flex-none text-muted-foreground" />
          <input ref={input} name="q" type="text" enterKeyHint="search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off"
            aria-label={t.search} placeholder={t.searchPlaceholder} className="min-h-10 min-w-0 flex-1 bg-transparent text-sm outline-none" />
          <button type="button" className="dex-btn" onClick={() => dialog.current?.close()}>{t.close}</button>
        </form>
        <div className="max-h-[26rem] overflow-y-auto p-1.5" aria-live="polite">
          {state === "busy" && <p className="p-3 text-xs text-muted-foreground">{w.searching}</p>}
          {state === "down" && <p className="p-3 text-xs text-muted-foreground">{t.noCatalog}</p>}
          {state === "idle" && q.trim().length >= 2 && !shown.length && <p className="p-3 text-xs text-muted-foreground">{t.nothing}</p>}
          <ul>
            {shown.map((h) => (
              <li key={h.id}>
                <Link href={`/title/${h.id}`} onClick={() => dialog.current?.close()} className="dex-row flex min-h-12 items-center gap-3 rounded-md p-1.5">
                  <span className="relative block h-12 w-8 flex-none overflow-hidden rounded bg-secondary">
                    {/* eslint-disable-next-line @next/next/no-img-element -- plain image */}
                    {h.cover && <img src={h.cover} alt="" width={64} height={96} loading="lazy" className="h-full w-full object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold" dir="auto">{h.name}</span>
                    <span className="block text-[11px] text-muted-foreground">{[h.year, h.kind].filter(Boolean).join(" · ")}</span>
                  </span>
                  <CountryTag code={h.country} language={language} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {q.trim().length >= 2 && (
          <Link href={`/search?q=${encodeURIComponent(q.trim())}`} onClick={() => dialog.current?.close()}
            className="block border-t border-border p-2.5 text-xs text-muted-foreground hover:text-foreground">{w.pressEnter}</Link>
        )}
      </dialog>
    </>
  );
}
