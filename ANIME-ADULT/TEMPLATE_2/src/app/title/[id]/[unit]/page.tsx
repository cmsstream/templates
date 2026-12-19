import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, List } from "lucide-react";
import { details, pathOf } from "@/catalog";
import type { Details } from "@/catalog/types";
import { Frame } from "@/components/frame";
import { PlayerStage, type Source } from "@/components/player-stage";
import { Mini, unitPath } from "@/components/post";
import { Track } from "@/components/track";
import { Crumbs, Fold, Notice } from "@/components/ui";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { context } from "@/lib/page";

type Props = { params: Promise<{ id: string; unit: string }> };

// No streaming source yet: a later task fills this list.
const NO_SOURCES: Source[] = [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const site = await getSite();
  const title = await details(site, id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { title: `${title.name} · ${wordsFor(site.language).episode} ${unit}`, robots: { index: false }, alternates: { canonical: `${pathOf(title)}/${unit}` } };
}

export default async function EpisodePage({ params }: Props) {
  const c = await context();
  const { site, t, w } = c;
  const { id, unit } = await params;
  let title: Details | null = null;
  try {
    title = await details(site, id);
  } catch {
    return <Frame><Notice text={t.noCatalog} action={{ label: t.retry, href: `/title/${encodeURIComponent(id)}/${encodeURIComponent(unit)}` }} /></Frame>;
  }
  if (!title) notFound();
  const index = title.units.findIndex((u) => u.number === unit);
  if (index < 0) notFound();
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
      <PlayerStage sources={NO_SOURCES} poster={current.image || title.banner || title.cover}
        reportHref={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`}>
        {bar(before, w.previousEpisode, "start")}
        <a className="cb-btn cb-ghost" href={`${pathOf(title)}#episodes`}><List size={16} aria-hidden="true" />{t.backToTitle}</a>
        {bar(after, w.nextEpisode, "end")}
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
          <ul className="cb-grid6">{title.recommended.slice(0, 6).map((r) => <li key={r.id}><Mini title={r} /></li>)}</ul>
        </section>
      )}
    </Frame>
  );
}
