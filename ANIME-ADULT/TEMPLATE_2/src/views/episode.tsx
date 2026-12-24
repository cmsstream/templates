// The episode page (the player): the data (load) and the markup (view), for both builds (ADR-002).
import { ChevronLeft, ChevronRight, List } from "lucide-react";
import { pathOf } from "@/catalog";
import type { Details } from "@/catalog/types";
import { Frame } from "@/components/frame";
import { PlayerStage } from "@/components/player-stage";
import { Mini, unitPath } from "@/components/post";
import { Track } from "@/components/track";
import { Crumbs, Fold, Notice } from "@/components/ui";
import type { Site } from "@/kit/cms";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";
import { ctxOf } from "@/lib/ctx";
import { loadTitle } from "@/views/title";

/** The title of an episode page. null: the title or the episode is unknown (the page says 404). */
export async function loadEpisode(site: Site, id: string, unit: string): Promise<Details | "down" | null> {
  const title = await loadTitle(site, id);
  if (title && title !== "down" && !title.units.some((u) => u.number === unit)) return null;
  return title;
}

export function EpisodeView({ site, id, unit, data }: { site: Site; id: string; unit: string; data: Details | "down" }) {
  const { t, w } = ctxOf(site);
  if (data === "down") return <Frame><Notice text={t.noCatalog} action={{ label: t.retry, href: `/title/${encodeURIComponent(id)}/${encodeURIComponent(unit)}` }} /></Frame>;
  const title = data;
  const index = title.units.findIndex((u) => u.number === unit);
  const current = title.units[index];
  const before = title.units[index - 1], after = title.units[index + 1];
  const label = `${t.episode} ${current.number}`;
  const path = unitPath(title, current.number);
  const bar = (target: typeof before, text: string, side: "start" | "end") => (
    <a className="cb-btn cb-ghost" href={target ? unitPath(title, target.number) : undefined} aria-disabled={target ? undefined : true}
      rel={side === "start" ? "prev" : "next"} data-ad-click={target ? "episode" : undefined}>
      {side === "start" && <ChevronLeft size={16} className="rtl:rotate-180" aria-hidden="true" />}
      {text}
      {side === "end" && <ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" />}
    </a>
  );
  return (
    <Frame>
      <Track id={title.id} title={title.name} poster={title.cover} path={path} unit={current.number} />
      <Crumbs label={w.breadcrumb} items={[
        { name: t.home, href: "/" }, { name: title.name, href: pathOf(title) }, { name: label },
      ]} />
      <h1 className="cb-h1">{title.name} · {label}</h1>
      <PlayerStage key={current.number} catalogId={title.catalogId} episode={current.number}
        poster={current.image || title.banner || title.cover}
        reportHref={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`}>
        {bar(before, w.previousEpisode, "start")}
        <a className="cb-btn cb-ghost" href={`${pathOf(title)}#episodes`}><List size={16} aria-hidden="true" />{t.backToTitle}</a>
        {bar(after, w.nextEpisode, "end")}
        <ShareMenu t={shareWords(t)} title={`${title.name} - ${label}`} className="cb-btn cb-ghost" />
      </PlayerStage>
      <section aria-labelledby="oth-h">
        <h2 className="cb-h2" id="oth-h">{w.otherEpisodes}</h2>
        <ul className="cb-epgrid">
          {title.units.map((u) => (
            <li key={u.id}>
              <a className="cb-ep" href={unitPath(title, u.number)} data-ad-click="episode" aria-current={u.number === current.number ? "page" : undefined}
                aria-label={`${t.episode} ${u.number}`}>{u.number}</a>
            </li>
          ))}
        </ul>
      </section>
      {title.text && (
        <section aria-labelledby="sum-h">
          <h2 className="cb-h2" id="sum-h">{w.summary}</h2>
          <Fold text={title.text} more={w.readMore} />
        </section>
      )}
      {title.recommended.length > 0 && (
        <section aria-labelledby="rec-h">
          <h2 className="cb-h2" id="rec-h">{t.recommended}</h2>
          <ul className="cb-gallery">{title.recommended.slice(0, 12).map((r) => <li key={r.id}><Mini title={r} /></li>)}</ul>
        </section>
      )}
    </Frame>
  );
}
