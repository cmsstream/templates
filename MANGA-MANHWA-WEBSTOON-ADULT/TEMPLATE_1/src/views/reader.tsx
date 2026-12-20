import { pathOf, type Details } from "@/catalog";
import { CoverWall } from "@/components/cover-wall";
import { Reader } from "@/components/reader";
import { TrackTitle } from "@/components/track-title";
import type { ReaderPage } from "@/components/reader-stage";
import type { Site } from "@/kit/cms";
import { myWords } from "@/lib/words";

export const decode = (text: string) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/** The place of the chapter in the list of the title (-1: this title has no such chapter: use notFound()). */
export const unitIndex = (title: Details, unit: string) => {
  const wanted = decode(unit);
  return title.units.findIndex((u) => u.id === wanted);
};

export function ReaderView({ site, title, unit, pages }: { site: Site; title: Details; unit: string; pages: ReaderPage[] }) {
  const w = myWords(site.language);
  const wanted = decode(unit);
  const index = unitIndex(title, unit);
  const path = pathOf(title);
  const more = (title.recommended.length ? title.recommended : title.related).slice(0, 5);
  return (
    <>
      <TrackTitle id={title.id} title={title.name} poster={title.cover} path={`${path}/${encodeURIComponent(wanted)}`} unit={title.units[index].number} />
      <Reader
        titleName={title.name} titlePath={path} pages={pages} index={index}
        reportHref={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`}
        units={title.units.map((u) => ({ id: u.id, number: u.number, name: u.name }))}
      >
        {more.length > 0 && (
          <section className="wrap py-5" aria-labelledby="more">
            <h2 id="more" className="section-head">{w.moreLikeThis}</h2>
            <CoverWall oneRow titles={more} language={site.language} path={pathOf} />
          </section>
        )}
      </Reader>
    </>
  );
}
