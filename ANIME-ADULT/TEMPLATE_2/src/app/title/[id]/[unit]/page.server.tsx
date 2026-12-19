import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { EpisodeView, loadEpisode } from "@/views/episode";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const site = await getSite();
  const title = await details(site, id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { title: `${title.name} · ${wordsFor(site.language).episode} ${unit}`, robots: { index: false }, alternates: { canonical: `${pathOf(title)}/${unit}` } };
}

export default async function EpisodePage({ params }: Props) {
  const site = await getSite();
  const { id, unit } = await params;
  const title = await loadEpisode(site, id, unit);
  if (!title) notFound();
  return <EpisodeView site={site} id={id} unit={unit} data={title} />;
}
