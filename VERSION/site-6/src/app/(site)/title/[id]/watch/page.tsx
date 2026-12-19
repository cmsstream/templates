import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogDown } from "@/catalog";
import { CatalogDownNote } from "@/components/catalog-down";
import { EpisodeList } from "@/components/episodes";
import { HistoryMark } from "@/components/history-mark";
import { PlayerStage, type Source } from "@/components/player-stage";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { loadTitle } from "@/lib/title-data";
import { href } from "@/lib/tiles";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ s?: string; e?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getSite();
  const found = await loadTitle(site, (await params).id).catch(() => null);
  return { title: found ? `${wordsFor(site.language).watch}: ${found.title.name}` : undefined, robots: { index: false } };
}

// Streaming is not part of this template yet: no source, so the stage says it honestly.
const sources: Source[] = [];

export default async function WatchPage({ params, searchParams }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  const [{ id }, { s, e }] = await Promise.all([params, searchParams]);
  const found = await loadTitle(site, id, s).catch((err) => (err instanceof CatalogDown ? ("down" as const) : Promise.reject(err)));
  if (found === "down") return <div className="pt-[var(--hdr)]"><h1 className="sr-only" dir="auto">{site.name}</h1><CatalogDownNote language={site.language} /></div>;
  if (!found) notFound();
  const { title, season, units } = found;
  const tv = title.kind === "TV" && units.length > 0;
  const index = tv ? Math.max(0, units.findIndex((u) => u.number === e)) : -1;
  const now = tv ? units[index] : null;
  const after = tv ? units[index + 1] : null;
  const nextSeason = tv && !after ? title.seasons.find((x) => x.number === season + 1) : null;
  const to = (n: number, ep: string) => `/title/${id}/watch?s=${n}&e=${ep}`;
  const next = after ? { href: to(season, after.number), label: after.name || `${t.episode} ${after.number}` }
    : nextSeason ? { href: to(nextSeason.number, "1"), label: `${t.season} ${nextSeason.number}` } : null;
  const subtitle = now ? `${t.season} ${season} · ${t.episode} ${now.number}${now.name ? `: ${now.name}` : ""}` : [title.year].filter(Boolean).join(" · ");
  return (
    <>
      <PlayerStage
        sources={sources} title={title.name} subtitle={subtitle} backHref={`/title/${id}`}
        reportHref={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`}
        next={next}
        panel={tv ? <EpisodeList id={id} seasons={title.seasons} initial={season} units={units} mode="watch" current={now ? { season, episode: now.number } : undefined} /> : null}
      />
      <HistoryMark id={title.id} title={title.name} poster={title.banner || title.cover}
        path={now ? href(`/title/${id}/watch`, { s: season, e: now.number }) : `/title/${id}/watch`} unit={now ? `s${season}e${now.number}` : undefined} />
    </>
  );
}
