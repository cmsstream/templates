// The reader. There is no page source yet: the stage gets an empty `pages` list and shows its honest empty state.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogDown, details } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { CatalogNotice } from "@/components/notice";
import { Reader } from "@/components/reader";
import { TrackTitle } from "@/components/track-title";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const site = await getSite();
  const title = await details(site, id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { title: `${title.name} - ${myWords(site.language).chShort} ${decodeURIComponent(unit)}`, robots: { index: false } };
}

export default async function ReaderPage({ params }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language);
  const { id } = await params;
  const unitId = decodeURIComponent((await params).unit);
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return <div className="p-4"><h1 className="sr-only" dir="auto">{site.name}</h1><CatalogNotice t={t} href={`/title/${id}/${encodeURIComponent(unitId)}`} /></div>;
  }
  if (!title) notFound();
  const unit = title.units.find((u) => u.id === unitId);
  if (!unit) notFound();
  const pages: string[] = []; // a later task fills this list with the page pictures of a source
  return (
    <>
      <TrackTitle id={title.id} title={title.name} poster={title.cover} unit={unit.id} />
      <Reader id={title.id} title={title.name} chapter={unit.id} chapterName={unit.name}
        chapters={title.units.map((u) => ({ id: u.id, number: u.number }))} pages={pages} />
    </>
  );
}
