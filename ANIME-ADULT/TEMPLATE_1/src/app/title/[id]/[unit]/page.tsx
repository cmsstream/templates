import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, pathOf } from "@/catalog";
import { Watch } from "@/components/watch";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { labelsFor } from "@/lib/labels";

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
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return (
      <div className="mx-auto grid max-w-xl place-items-center gap-4 rounded-2xl border p-10 text-center">
        <h1 className="text-2xl font-bold">{labels.t.details}</h1>
        <p role="alert">{labels.t.noCatalog}</p>
        <Link href={`/title/${encodeURIComponent(id)}/${encodeURIComponent(unit)}`} className="kit-button">{labels.t.retry}</Link>
      </div>
    );
  }
  const current = title?.units.find((u) => u.id === unit);
  if (!title || !current) notFound();
  return <Watch title={title} unit={current} labels={labels} />;
}
