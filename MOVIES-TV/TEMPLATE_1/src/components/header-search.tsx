"use client";
import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { href } from "@/lib/tiles";

/** The search of the top bar: an icon that opens a field. The results show while the visitor types, and the address changes. */
export function HeaderSearch() {
  const { t, m } = useSite();
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const onSearch = path === "/search";
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(params.get("q") ?? "");
  const input = useRef<HTMLInputElement>(null);
  const icon = useRef<HTMLAnchorElement>(null);
  const timer = useRef(0);
  const shown = open || onSearch;

  useEffect(() => {
    if (onSearch && document.activeElement !== input.current) setValue(params.get("q") ?? "");
  }, [onSearch, params]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function go(text: string) {
    const url = href("/search", { q: text.trim(), kind: onSearch ? params.get("kind") : "" });
    if (onSearch) router.replace(url, { scroll: false });
    else router.push(url);
  }
  function change(text: string) {
    setValue(text);
    window.clearTimeout(timer.current);
    if (text.trim() || onSearch) timer.current = window.setTimeout(() => go(text), 280);
  }

  const button = "grid size-11 shrink-0 place-items-center rounded-full text-inherit hover:bg-[color-mix(in_srgb,currentColor_15%,transparent)] focus-visible:outline-3 focus-visible:outline-offset-[-2px] focus-visible:outline-current";
  if (!shown) {
    return (
      <a ref={icon} href="/search" aria-label={m.openSearch} title={t.search} className={button}
        onClick={(e) => { e.preventDefault(); setOpen(true); }}>
        <Search className="size-5" aria-hidden="true" />
      </a>
    );
  }
  return (
    <form role="search" action="/search" method="get"
      onSubmit={(e) => { e.preventDefault(); window.clearTimeout(timer.current); go(value); }}
      className="flex h-11 min-w-0 items-center gap-1 border border-[color-mix(in_srgb,var(--kit-text)_60%,transparent)] bg-background px-2 text-foreground max-md:absolute max-md:inset-x-2 max-md:top-1.5 max-md:z-10 md:w-72">
      <Search className="size-5 shrink-0" aria-hidden="true" />
      <input ref={input} name="q" type="search" value={value} autoComplete="off" aria-label={t.searchFor} placeholder={t.searchFor}
        onChange={(e) => change(e.target.value)}
        onBlur={() => { if (!value && !onSearch) setOpen(false); }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          if (value) { change(""); return; }
          setOpen(false);
          requestAnimationFrame(() => icon.current?.focus());
        }}
        className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden" />
      {value && (
        <button type="button" aria-label={m.clearSearch} onClick={() => { change(""); input.current?.focus(); }}
          className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-[color-mix(in_srgb,currentColor_15%,transparent)]">
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </form>
  );
}
