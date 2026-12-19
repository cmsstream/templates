import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { Watch } from "@/components/watch";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { labelsFor } from "@/lib/labels";
import { loadWatch, WatchDown } from "@/views/watch";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getSite();
  const { id, unit } = await params;
  const title = await details(site, id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { title: `${title.name} – ${wordsFor(site.language).episode} ${unit}`, robots: { index: false }, alternates: { canonical: pathOf(title) } };
}

export default async function UnitPage({ params }: Props) {
  const site = await getSite();
  const labels = labelsFor(site);
  const { id, unit } = await params;
  const title = await loadWatch(site, id);
  if (title === "down") return <WatchDown labels={labels} to={`/title/${encodeURIComponent(id)}/${encodeURIComponent(unit)}`} />;
  const current = title?.units.find((u) => u.id === unit);
  if (!title || !current) notFound();
  return <Watch title={title} unit={current} labels={labels} />;
}
