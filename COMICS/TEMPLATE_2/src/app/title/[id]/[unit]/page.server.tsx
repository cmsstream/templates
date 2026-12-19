import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details } from "@/catalog";
import { getSite } from "@/kit/cms";
import { loadUnit, UnitView } from "@/views/unit";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const title = await details(await getSite(), id).catch(() => null);
  const row = title?.units.find((u) => u.id === unit);
  return title ? { title: `${title.name}${row ? ` #${row.number}` : ""}`, robots: { index: false } } : { robots: { index: false } };
}

export default async function ReaderPage({ params }: Props) {
  const site = await getSite();
  const { id, unit } = await params;
  const data = await loadUnit(site, id, unit);
  if (!data) notFound();
  return <UnitView site={site} id={id} unit={unit} data={data} />;
}
