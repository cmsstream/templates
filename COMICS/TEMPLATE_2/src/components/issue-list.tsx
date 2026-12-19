"use client";
import Link from "@/components/link";
import { useMemo, useState } from "react";
import { useWords } from "@/components/use-words";
import { dateText } from "@/lib/format";

export type IssueRow = { id: string; number: string; name: string; date: string; image: string };
const STEP = 25;

/** The issues as rows with a cover thumbnail, a range selector and an order switch. */
export function IssueList({ titleId, units, current }: { titleId: string; units: IssueRow[]; current?: string }) {
  const { w, language } = useWords();
  const [range, setRange] = useState(0);
  const [newest, setNewest] = useState(false);
  const ranges = Math.ceil(units.length / STEP);
  const shown = useMemo(() => {
    const ordered = newest ? [...units].reverse() : units;
    return ranges > 1 ? ordered.slice(range * STEP, range * STEP + STEP) : ordered;
  }, [units, range, newest, ranges]);
  if (!units.length) return <p className="gc-panel p-6 text-muted-foreground">{w.noIssues}</p>;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {ranges > 1 && (
          <label className="flex items-center gap-2 text-sm font-semibold">{w.range}
            <select value={range} onChange={(e) => setRange(Number(e.target.value))} className="h-10 rounded-full border border-border bg-card px-3">
              {Array.from({ length: ranges }, (_, i) => (
                <option key={i} value={i}>{i * STEP + 1}–{Math.min(units.length, (i + 1) * STEP)}</option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="gc-chip" aria-pressed={newest} onClick={() => { setNewest(!newest); setRange(0); }}>{w.newestFirst}</button>
      </div>
      <ul className="gc-panel divide-y divide-border p-1">
        {shown.map((u) => (
          <li key={u.id}>
            <Link href={`/title/${titleId}/${u.id}`} data-ad-click="episode" aria-current={current === u.id ? "page" : undefined} className="gc-row-item !grid-cols-[auto_1fr_auto]">
              {u.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures
                <img src={u.image} alt="" width={40} height={60} loading="lazy" className="h-[60px] w-10 rounded-md object-cover" />
              ) : <span className="h-[60px] w-10 rounded-md bg-secondary" aria-hidden="true" />}
              <span className="min-w-0">
                <span className="block truncate font-bold">#{u.number}</span>
                {u.name && <span className="block truncate text-sm text-muted-foreground" title={u.name} dir="auto">{u.name}</span>}
              </span>
              <span className="text-xs text-muted-foreground">{dateText(language, u.date)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
