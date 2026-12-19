"use client";
// The search field with suggestions while typing. Without JavaScript it is a normal GET form field.
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

type Hint = { id: string; name: string; cover: string; genre: string };

export function SearchBox({ defaultValue = "", className = "", big = false, autoFocus = false }: { defaultValue?: string; className?: string; big?: boolean; autoFocus?: boolean }) {
  const { t, language } = useSite();
  const w = myWords(language);
  const [value, setValue] = useState(defaultValue);
  const [hints, setHints] = useState<Hint[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const list = useId();

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) { setHints([]); return; }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : []))
        .then((found: Hint[]) => { setHints(Array.isArray(found) ? found : []); setActive(-1); })
        .catch(() => {});
    }, 220);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [value]);

  useEffect(() => {
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  function key(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") { setOpen(false); return; }
    if (!hints.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (e.key === "ArrowDown" ? (a + 1) % hints.length : (a - 1 + hints.length) % hints.length));
    } else if (e.key === "Enter" && active >= 0 && open) {
      e.preventDefault();
      router.push(`/title/${hints[active].id}`);
    }
  }
  const shown = open && hints.length > 0;
  return (
    <div ref={box} className={`relative ${className}`}>
      <Search size={big ? 22 : 18} aria-hidden="true" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <input name="q" type="search" value={value} autoFocus={autoFocus} autoComplete="off" enterKeyHint="search" maxLength={100}
        onChange={(e) => { setValue(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={key}
        placeholder={t.searchPlaceholder} aria-label={t.search} role="combobox" aria-expanded={shown} aria-controls={list}
        aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${list}-${active}` : undefined}
        className={`w-full rounded-full border border-border bg-secondary ps-11 pe-4 text-foreground placeholder:text-muted-foreground focus:border-[var(--brand)] focus:outline-2 focus:outline-[var(--brand)] ${big ? "h-14 text-lg" : "h-11 text-sm"}`} />
      <ul id={list} role="listbox" aria-label={w.suggestions} hidden={!shown}
        className="absolute inset-x-0 top-full z-40 mt-2 max-h-[70vh] overflow-auto rounded-2xl border border-border bg-popover p-1.5 shadow-xl">
        {hints.map((h, i) => (
          <li key={h.id} id={`${list}-${i}`} role="option" aria-selected={i === active}>
            <a href={`/title/${h.id}`} onClick={() => setOpen(false)}
              className={`flex min-h-12 items-center gap-3 rounded-xl p-1.5 hover:bg-secondary ${i === active ? "bg-secondary" : ""}`}>
              <span className="size-10 shrink-0 overflow-hidden rounded-lg bg-secondary">
                {h.cover && <img src={h.cover} alt="" width={40} height={40} loading="lazy" className="size-full object-cover object-top" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold" dir="auto">{h.name}</span>
                {h.genre && <span className="block truncate text-xs text-muted-foreground">{h.genre}</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
