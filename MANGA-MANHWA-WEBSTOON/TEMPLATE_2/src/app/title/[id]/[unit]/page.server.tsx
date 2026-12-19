import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details } from "@/catalog";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadReader, ReaderDown, ReaderView } from "@/views/reader";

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
  const { id, unit } = await params;
  const unitId = decodeURIComponent(unit);
  const found = await loadReader(site, id, unitId);
  if (found === "down") return <ReaderDown site={site} href={`/title/${id}/${encodeURIComponent(unitId)}`} />;
  if (!found) notFound();
  return <ReaderView found={found} />;
}
