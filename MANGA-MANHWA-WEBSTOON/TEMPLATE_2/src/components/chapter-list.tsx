"use client";
// Chapters grouped by volume, in collapsible blocks with dense rows.
import Link from "@/components/link";
import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { useSite } from "@/components/site-context";
import { formats } from "@/components/ui";
import type { Unit } from "@/catalog/types";
import { fill, myWords } from "@/lib/words";

export function ChapterList({ id, units, newestFirst, orderHrefs }: { id: string; units: Unit[]; newestFirst: boolean; orderHrefs: { asc: string; desc: string } }) {
  const { language } = useSite();
  const w = myWords(language);
  const f = formats(language);
  const root = useRef<HTMLDivElement>(null);
  const groups = new Map<number | null, Unit[]>();
  for (const u of units) groups.set(u.season, [...(groups.get(u.season) ?? []), u]);
  const keys = [...groups.keys()].sort((a, b) => (a === null ? -1 : b === null ? 1 : a - b));
  if (newestFirst) keys.reverse();
  const setAll = (open: boolean) => root.current?.querySelectorAll("details").forEach((d) => { d.open = open; });
  const single = keys.length === 1;

  return (
    <div ref={root}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="me-auto text-xs text-muted-foreground">{fill(w.chaptersCount, units.length)}</span>
        {!single && <>
          <button type="button" className="dex-btn" onClick={() => setAll(true)}>{w.expandAll}</button>
          <button type="button" className="dex-btn" onClick={() => setAll(false)}>{w.collapseAll}</button>
        </>}
        <Link className="dex-btn" href={newestFirst ? orderHrefs.asc : orderHrefs.desc} scroll={false}>{newestFirst ? w.oldestFirst : w.newestFirst}</Link>
      </div>
      <div className="flex flex-col gap-1.5">
        {keys.map((key, index) => {
          const rows = [...(groups.get(key) ?? [])];
          if (newestFirst) rows.reverse();
          return (
            <details key={String(key)} open={index < 2 || single} className="dex-card overflow-hidden">
              <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 px-3 text-[13px] font-bold [&::-webkit-details-marker]:hidden">
                <ChevronDown size={14} aria-hidden="true" className="transition-transform [details:not([open])_&]:-rotate-90 rtl:[details:not([open])_&]:rotate-90" />
                <span>{key === null ? w.noVolume : fill(w.volume, key)}</span>
                <span className="ms-auto text-[11px] font-normal text-muted-foreground">{fill(w.chaptersCount, rows.length)}</span>
              </summary>
              <ul className="divide-y divide-border border-t border-border">
                {rows.map((u) => (
                  <li key={u.id}>
                    <Link href={`/title/${id}/${encodeURIComponent(u.id)}`} data-ad-click="episode" className="dex-row flex min-h-9 items-center gap-3 px-3 py-1 text-[13px]">
                      <span className="w-14 flex-none font-bold tabular-nums">{w.chShort} {u.number}</span>
                      <span className="min-w-0 flex-1 truncate text-muted-foreground" title={u.name} dir="auto">{u.name}</span>
                      {u.pages ? <span className="hidden text-[11px] text-muted-foreground sm:block">{fill(w.pagesCount, u.pages)}</span> : null}
                      {u.date && <span className="w-24 flex-none text-end text-[11px] text-muted-foreground">{f.date(u.date)}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}
