import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { CoverWall } from "@/components/cover-wall";
import { Reader } from "@/components/reader";
import { TrackTitle } from "@/components/track-title";
import { getSite } from "@/kit/cms";
import { fill, myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string; unit: string }> };

const decode = (text: string) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const site = await getSite();
  const title = await details(site, id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { title: `${title.name} - ${fill(myWords(site.language).chapterN, { n: decode(unit) })}`, robots: { index: false } };
}

export default async function ReaderPage({ params }: Props) {
  const { id, unit } = await params;
  const site = await getSite();
  const w = myWords(site.language);
  const title = await details(site, id);
  if (!title) notFound();
  const wanted = decode(unit);
  const index = title.units.findIndex((u) => u.id === wanted);
  if (index < 0) notFound();
  const path = pathOf(title);
  const more = (title.recommended.length ? title.recommended : title.related).slice(0, 5);
  return (
    <>
      <TrackTitle id={title.id} title={title.name} poster={title.cover} path={`${path}/${encodeURIComponent(wanted)}`} unit={title.units[index].number} />
      <Reader
        titleName={title.name} titlePath={path} pages={[]} index={index}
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
