import { CatalogDown, details, facets as askFacets, pathOf, type Details, type Facets } from "@/catalog";
import { AdPlace } from "@/kit/ads";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { PlayerStage, type Source } from "@/components/player-stage";
import { TitleActions } from "@/components/title-actions";
import { DownNote } from "@/components/states";
import { VideoGrid } from "@/components/video-grid";
import { dateText, lengthText, percentText } from "@/lib/format";
import { tagHref, tagIds } from "@/lib/search-state";
import { myWords } from "@/lib/words";

// No streaming source yet: a later task fills this list.
const NO_SOURCES: Source[] = [];

/** One title with the tags of the catalog. "down": the catalog does not answer. null: no such title (notFound()). */
export async function loadTitle(site: Site, id: string): Promise<{ title: Details; facets: Facets | null } | "down" | null> {
  const [title, facets] = await Promise.all([
    details(site, id).catch((error) => { if (error instanceof CatalogDown) return "down" as const; throw error; }),
    askFacets(site).catch(() => null),
  ]);
  if (title === "down") return "down";
  return title ? { title, facets } : null;
}
export type TitleData = NonNullable<Awaited<ReturnType<typeof loadTitle>>>;

export function TitleView({ site, id, data }: { site: Site; id: string; data: TitleData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  if (data === "down") return <><h1 className="xv-h1" dir="auto">{site.name}</h1><DownNote t={t} href={`/title/${id}`} /></>;
  const { title, facets } = data;
  const ids = tagIds(facets);
  const length = lengthText(title.minutes, w), rating = percentText(title.score, site.language), date = dateText(title.date, site.language);
  const facts = [date && `${w.released}: ${date}`, length && `${w.duration}: ${length}`, rating && `${t.rating}: ${rating}`].filter(Boolean);
  return (
    <>
      <div className="xv-watch">
        <div className="xv-watch-main">
          <div className="xv-titlebar">
            <h1 title={title.name} dir="auto">{title.name}</h1>
            {length && <span className="xv-dur">{length}</span>}
          </div>
          <div className="xv-chips">
            {title.maker && <a className="xv-chip-strong" href={`/channel/${title.maker.id}`} dir="auto">{title.maker.name}</a>}
            {title.people.map((p) => <a key={p.id} className="xv-chip-person" href={`/performer/${p.id}`} dir="auto">{p.name}</a>)}
            {title.tags.map((name) => <a key={name} href={tagHref(ids, name)} dir="auto">{name}</a>)}
          </div>
          <PlayerStage sources={NO_SOURCES} poster={title.banner || title.cover} label={w.playerStage} empty={w.noSource} />
          <TitleActions id={title.id} name={title.name} poster={title.cover} path={pathOf(title)}
            reportHref={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${title.catalog}`} />
          {facts.length > 0 && <p className="xv-meta">{facts.join(" · ")}</p>}
          {title.text && (
            <details className="xv-desc">
              <summary dir="auto">{t.description}</summary>
              <p dir="auto">{title.text}</p>
            </details>
          )}
        </div>
        <AdPlace label={t.ad} ads={site.ads} place="content" className="xv-adcol" />
      </div>
      {title.recommended.length > 0 && (
        <section aria-labelledby="related-h">
          <h2 id="related-h" className="xv-section-h">{w.relatedVideos}</h2>
          <VideoGrid items={title.recommended} w={w} language={site.language} className="xv-related" />
        </section>
      )}
    </>
  );
}
