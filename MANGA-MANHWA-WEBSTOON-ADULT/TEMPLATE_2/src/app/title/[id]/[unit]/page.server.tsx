import type { Metadata } from "next";
import { details } from "@/catalog";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadPages, loadReader, ReaderView } from "@/views/reader";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const site = await getSite();
  const title = await details(site, id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { title: `${title.name} — ${myWords(site.language).chapterWord} ${decodeURIComponent(unit)}`, robots: { index: false } };
}

export default async function Reader({ params }: Props) {
  const site = await getSite();
  const { id, unit } = await params;
  const data = await loadReader(site, id);
  return <ReaderView site={site} id={id} unit={unit} data={data} pages={await loadPages(site, id, unit, data)} />;
}
