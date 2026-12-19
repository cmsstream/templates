import type { Details, Unit } from "@/catalog/types";
import { EpisodeList } from "@/components/episodes";
import { HistoryMark } from "@/components/history-mark";
import { PlayerStage, type Source } from "@/components/player-stage";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href } from "@/lib/tiles";
import { myWords } from "@/lib/words";

// Streaming is not part of this template yet: no source, so the stage says it honestly.
const sources: Source[] = [];

type Found = { title: Details; season: number; units: Unit[] };

/** The player of one title. e: the number of the episode in the address. */
export function WatchView({ site, id, found, e }: { site: Site; id: string; found: Found; e?: string }) {
  const t = wordsFor(site.language);
  const m = myWords(site.language);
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
