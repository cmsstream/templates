import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pages } from "@/catalog";
import { getSite } from "@/kit/cms";
import { fill, myWords } from "@/lib/words";
import { decode, ReaderView, unitIndex } from "@/views/reader";

type Props = { params: Promise<{ id: string; unit: string }> };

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
  const title = await details(site, id);
  if (!title) notFound();
  if (unitIndex(title, unit) < 0) notFound();
  return <ReaderView site={site} title={title} unit={unit} pages={await pages(site, id, decode(unit))} />;
}
