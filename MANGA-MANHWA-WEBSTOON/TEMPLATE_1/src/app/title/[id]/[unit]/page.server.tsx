import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pages } from "@/catalog";
import { getSite } from "@/kit/cms";
import { unitName } from "@/lib/ui";
import { myWords } from "@/lib/words";
import { ReaderView, unitIndex } from "@/views/reader";
import { loadTitle, TitleDown } from "@/views/title";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const site = await getSite();
  const title = await details(site, id).catch(() => null);
  const found = title?.units.find((u) => u.id === decodeURIComponent(unit));
  if (!title || !found) return { robots: { index: false } };
  return { title: `${title.name} · ${unitName(myWords(site.language), found)}`, robots: { index: false } };
}

export default async function Reader({ params }: Props) {
  const site = await getSite();
  const { id, unit: raw } = await params;
  const title = await loadTitle(site, id);
  if (title === "down") return <TitleDown site={site} retry={`/title/${id}/${raw}`} />;
  if (!title) notFound();
  if (unitIndex(title, raw) < 0) notFound();
  return <ReaderView site={site} title={title} raw={raw} pages={await pages(site, id, decodeURIComponent(raw))} />;
}
