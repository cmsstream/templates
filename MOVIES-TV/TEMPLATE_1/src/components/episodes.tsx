"use client";
import { Play } from "lucide-react";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import type { Unit } from "@/catalog/types";
import { useSite } from "@/components/site-context";
import { dateText, duration } from "@/lib/format";
import { loadSeason } from "@/lib/load-season";
import { fill } from "@/lib/words";

type Props = {
  id: string; seasons: { number: number; name: string; count: number }[]; initial: number; units: Unit[];
  mode?: "info" | "watch"; current?: { season: number; episode: string }; limit?: number;
};

/** The episodes of a series with a season select. "watch": compact rows of the player panel, the current one is marked. */
export function EpisodeList({ id, seasons, initial, units: first, mode = "info", current, limit = 10 }: Props) {
  const { t, m, language } = useSite();
  const [number, setNumber] = useState(initial);
  const [units, setUnits] = useState(first);
  const [state, setState] = useState<"" | "busy" | "down">("");
  const [all, setAll] = useState(false);
  const first_ = useRef(true);

  useEffect(() => {
    if (first_.current) { first_.current = false; return; }
    const stop = new AbortController();
    setState("busy");
    loadSeason(language, id, number, stop.signal)
      .then((found) => { if (!stop.signal.aborted) { setUnits(found); setState(""); setAll(false); } })
      .catch(() => { if (!stop.signal.aborted) setState("down"); });
    return () => stop.abort();
  }, [id, number, language]);

  const shown = mode === "watch" || all ? units : units.slice(0, limit);
  const watch = (u: Unit) => `/title/${id}/watch?s=${u.season ?? number}&e=${u.number}`;
  const info = mode === "info";
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className={info ? "text-xl font-bold" : "text-base font-bold"}>{t.episodes}</h2>
        {seasons.length > 1 ? (
          <select value={number} onChange={(e) => setNumber(Number(e.target.value))} aria-label={t.season}
            className="min-h-11 rounded-[calc(var(--kit-radius)*0.5)] border border-border bg-secondary px-3 text-sm font-semibold text-foreground">
            {seasons.map((s) => <option key={s.number} value={s.number}>{t.season} {s.number}</option>)}
          </select>
        ) : seasons[0] && <p className="text-sm text-muted-foreground">{t.season} {seasons[0].number}</p>}
      </div>
      {state === "down" && <p role="alert" className="py-4 text-sm text-muted-foreground">{t.noCatalog}</p>}
      {state === "busy" && <p role="status" className="py-4 text-sm text-muted-foreground">{t.loading}</p>}
      {!units.length && !state && <p className="py-4 text-sm text-muted-foreground">{t.noEpisodes}</p>}
      <ol className={`flex flex-col ${info ? "divide-y divide-border border-y border-border" : "gap-1"}`} aria-busy={state === "busy"}>
        {shown.map((u) => {
          const now = current?.season === (u.season ?? number) && current.episode === u.number;
          const length = duration(u.minutes, language);
          return (
            <li key={u.id}>
              <Link href={watch(u)} prefetch={false} aria-current={now ? "true" : undefined}
                className={`group flex items-start gap-3 p-3 hover:bg-secondary focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-[var(--kit-text)] md:gap-4 ${now ? "bg-secondary" : ""}`}>
                <span className="w-6 shrink-0 pt-1 text-center text-lg text-muted-foreground md:w-8 md:text-2xl" aria-hidden="true">{u.number}</span>
                <span className={`relative block aspect-video shrink-0 overflow-hidden rounded bg-[var(--kit-surface-2)] ${info ? "w-28 md:w-40" : "w-24"}`}>
                  {u.image && <img src={u.image} alt="" width={320} height={180} loading="lazy" decoding="async" className="size-full object-cover" />}
                  <span className="kit-on-media absolute inset-0 grid place-items-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Play className="size-6 fill-current" aria-hidden="true" />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-sm font-bold md:text-base" title={u.name}>
                      <span className="sr-only">{t.episode} {u.number}: </span>{u.name || `${t.episode} ${u.number}`}
                    </span>
                    {length && <span className="shrink-0 text-xs text-muted-foreground">{length}</span>}
                  </span>
                  {info && u.date && <span className="mt-0.5 block text-xs text-muted-foreground">{dateText(u.date, language)}</span>}
                  {info && u.text && <span className="mt-1 line-clamp-2 text-sm text-muted-foreground md:line-clamp-3" dir="auto">{u.text}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      {mode === "info" && !all && units.length > limit && (
        <button type="button" onClick={() => setAll(true)} className="mt-3 min-h-11 w-full rounded-[calc(var(--kit-radius)*0.5)] border border-border bg-secondary text-sm font-semibold hover:brightness-110">
          {m.showAllEpisodes} ({fill("{n}", { n: units.length })})
        </button>
      )}
    </div>
  );
}
