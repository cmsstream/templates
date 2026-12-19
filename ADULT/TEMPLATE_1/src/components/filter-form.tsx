"use client";
// The filter column. It is a normal GET form (works without JavaScript); with JavaScript it also sends itself after a change.
import { SlidersHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import { useT } from "@/lib/use-t";

export function FilterForm({ action, active, children }: { action: string; active: number; children: React.ReactNode }) {
  const { t } = useT();
  const box = useRef<HTMLDetailsElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const wide = matchMedia("(min-width: 64rem)");
    const sync = () => { if (box.current) box.current.open = wide.matches; };
    sync();
    wide.addEventListener("change", sync);
    return () => { wide.removeEventListener("change", sync); clearTimeout(timer.current); };
  }, []);

  return (
    <details ref={box} className="a1-filters rounded-[var(--r)] border border-border bg-card lg:border-0 lg:bg-transparent">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3.5 text-sm font-bold [&::-webkit-details-marker]:hidden">
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        {t.filters}
        {active > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{active}</span>}
      </summary>
      <form
        method="get" action={action} className="grid gap-5 px-3.5 pb-4 pt-2 lg:p-0"
        onChange={(event) => {
          if (!(event.target as HTMLElement).closest("[data-auto]")) return;
          clearTimeout(timer.current);
          const form = event.currentTarget;
          timer.current = setTimeout(() => form.requestSubmit(), 450);
        }}
      >
        {children}
      </form>
    </details>
  );
}

type Tag = { id: string; name: string; group: string };

/** A list of check boxes with its own filter field. The field is not part of the form. */
export function TagPicker({ tags, selected }: { tags: Tag[]; selected: string[] }) {
  const { t } = useT();
  const list = useRef<HTMLUListElement>(null);
  const none = useRef<HTMLParagraphElement>(null);
  const ordered = [...tags.filter((x) => selected.includes(x.id)), ...tags.filter((x) => !selected.includes(x.id))];

  function narrow(text: string) {
    const needle = text.trim().toLowerCase();
    let shown = 0;
    list.current?.querySelectorAll<HTMLLIElement>("li").forEach((li) => {
      const match = !needle || (li.dataset.name ?? "").includes(needle);
      li.hidden = !match;
      if (match) shown++;
    });
    if (none.current) none.current.hidden = shown > 0;
  }

  return (
    <div>
      <input
        type="search" aria-label={t.filterCategories} placeholder={t.filterCategories} autoComplete="off"
        onInput={(e) => narrow(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
        className="mb-2 h-10 w-full rounded-[var(--r)] border border-border bg-background px-3 text-sm placeholder:text-muted-foreground focus:border-[var(--brand)] focus:outline-none"
      />
      <ul ref={list} className="max-h-72 overflow-y-auto overscroll-contain rounded-[var(--r)] border border-border bg-background p-1">
        {ordered.map((tag) => (
          <li key={tag.id} data-name={tag.name.toLowerCase()}>
            <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-sm px-2 text-sm hover:bg-secondary">
              <input type="checkbox" name="tag" value={tag.id} defaultChecked={selected.includes(tag.id)} data-auto className="size-4 shrink-0 accent-[var(--brand)]" />
              <span className="min-w-0 truncate" title={tag.group || undefined} dir="auto">{tag.name}</span>
            </label>
          </li>
        ))}
      </ul>
      <p ref={none} hidden className="px-2 py-3 text-sm text-muted-foreground">{t.noMatch}</p>
    </div>
  );
}
