"use client";
import Link from "@/components/link";
import { SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PublisherMark } from "@/components/cover";
import { useWords } from "@/components/use-words";

type Pub = { id: string; name: string; image: string };

/** The filter column: search words and a publisher list with its own search. A GET form, so it works without JavaScript. */
export function FilterPanel({ action, q, maker, sort, view, publishers }: {
  action: string; q: string; maker: string; sort: string; view: string; publishers: Pub[];
}) {
  const { t, w } = useWords();
  const box = useRef<HTMLDetailsElement>(null);
  const [find, setFind] = useState("");
  // Open by default on a computer; a phone starts closed.
  useEffect(() => { if (matchMedia("(min-width: 1024px)").matches && box.current) box.current.open = true; }, []);
  const shown = useMemo(() => publishers.filter((p) => p.name.toLowerCase().includes(find.trim().toLowerCase())), [publishers, find]);
  return (
    <details ref={box} className="gc-panel lg:sticky lg:top-36">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 font-bold [&::-webkit-details-marker]:hidden">
        <SlidersHorizontal size={18} aria-hidden="true" />{t.filters}
      </summary>
      <form action={action} className="flex flex-col gap-4 border-t border-border p-4">
        {sort && <input type="hidden" name="sort" value={sort} />}
        {view && <input type="hidden" name="view" value={view} />}
        <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.search}
          <input name="q" defaultValue={q} maxLength={80} className="h-11 rounded-full border border-border bg-background px-4 text-base font-normal" />
        </label>
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-sm font-semibold">{w.filterPublisher}</legend>
          <label className="sr-only" htmlFor="pub-find">{w.searchPublishers}</label>
          <input id="pub-find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={w.searchPublishers}
            className="mb-2 h-10 w-full rounded-full border border-border bg-background px-4 text-sm" />
          <div className="max-h-64 overflow-y-auto pe-1">
            <label className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm hover:bg-secondary">
              <input type="radio" name="maker" value="" defaultChecked={!maker} className="h-5 w-5 accent-[var(--brand)]" />{w.allPublishers}
            </label>
            {shown.map((p) => (
              <label key={p.id} className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm hover:bg-secondary">
                <input type="radio" name="maker" value={p.id} defaultChecked={maker === p.id} className="h-5 w-5 accent-[var(--brand)]" />
                <PublisherMark name={p.name} logo={p.image} /><span className="truncate" title={p.name} dir="auto">{p.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex gap-2">
          <button className="kit-button !rounded-full flex-1">{t.filter}</button>
          <Link href={sort ? `${action}?sort=${sort}` : action} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-secondary">{t.reset}</Link>
        </div>
      </form>
    </details>
  );
}
