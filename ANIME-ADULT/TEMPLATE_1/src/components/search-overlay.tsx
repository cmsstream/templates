"use client";
import { Clock, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";

const KEY = "lists:searches";
type Hit = { id: string; name: string; year: number | null; cover: string; href: string };

const readRecent = (): string[] => {
  try {
    const found = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(found) ? found.filter((v) => typeof v === "string").slice(0, 8) : [];
  } catch {
    return [];
  }
};
const writeRecent = (list: string[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage blocked: the list is only for this page
  }
};

/** Full search overlay: a native dialog with a GET form, recent searches of this browser and live suggestions. */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, w } = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [hits, setHits] = useState<Hit[]>([]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setRecent(readRecent());
      el.showModal();
      input.current?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    const q = text.trim();
    if (q.length < 2) return void setHits([]);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((r) => r.json()).then((list) => Array.isArray(list) && setHits(list)).catch(() => {});
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [text]);

  const remember = (value: string) => {
    const q = value.trim();
    if (q) writeRecent([q, ...readRecent().filter((r) => r !== q)].slice(0, 8));
  };
  const clear = () => { writeRecent([]); setRecent([]); };

  return (
    <dialog ref={dialog} onClose={onClose} aria-label={t.searchFor} className="search-overlay">
      <div className="mx-auto flex h-full w-full max-w-3xl flex-col gap-4 p-4 md:p-8">
        <form action="/search" method="get" role="search" onSubmit={() => remember(text)} className="flex items-center gap-2">
          <div className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-full border bg-card px-4 focus-within:ring-2 focus-within:ring-[var(--brand)]">
            <Search size={20} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            <input ref={input} name="q" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } }} type="search" autoComplete="off"
              maxLength={100} placeholder={w.searchTitles} aria-label={w.searchTitles}
              className="min-h-11 w-full min-w-0 bg-transparent text-base outline-none" />
          </div>
          <button type="submit" className="kit-button">{t.find}</button>
          <button type="button" onClick={onClose} aria-label={t.close} title={t.close}
            className="grid size-11 shrink-0 place-items-center rounded-full border hover:bg-secondary">
            <X size={20} aria-hidden="true" />
          </button>
        </form>
        {hits.length > 0 && (
          <section aria-label={w.suggestions}>
            <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{w.suggestions}</h2>
            <ul className="flex flex-col gap-1">
              {hits.map((hit) => (
                <li key={hit.id}>
                  <Link href={hit.href} onClick={() => { remember(text); onClose(); }}
                    className="flex min-h-14 items-center gap-3 rounded-xl p-2 hover:bg-secondary">
                    {hit.cover ? <img src={hit.cover} alt="" width={40} height={60} loading="lazy" className="aspect-[2/3] w-10 rounded-md object-cover" /> : <span className="aspect-[2/3] w-10 rounded-md bg-secondary" />}
                    <span className="min-w-0"><span className="line-clamp-2 font-medium" dir="auto">{hit.name}</span>{hit.year ? <span className="text-sm text-muted-foreground">{hit.year}</span> : null}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {recent.length > 0 && (
          <section aria-label={w.recentSearches}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-muted-foreground">{w.recentSearches}</h2>
              <button type="button" onClick={clear} className="min-h-11 px-2 text-sm font-semibold text-muted-foreground hover:text-foreground">{w.clearRecent}</button>
            </div>
            <ul className="flex flex-wrap gap-2">
              {recent.map((r) => (
                <li key={r}>
                  <Link href={`/search?q=${encodeURIComponent(r)}`} onClick={onClose}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 text-sm hover:bg-secondary">
                    <Clock size={14} aria-hidden="true" className="text-muted-foreground" />{r}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </dialog>
  );
}
