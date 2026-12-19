import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { titleMetadata } from "@/kit/seo";
import type { SP } from "@/lib/params";
import { loadUnit, UnitView } from "@/views/unit";

type Props = { params: Promise<{ id: string; unit: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const found = await loadUnit(await getSite(), id, unit).catch(() => "down" as const);
  if (found === "down" || !found.title || !found.data) return { robots: { index: false } };
  const { title, data } = found;
  const name = `${title.name} #${data.number}`;
  return { ...titleMetadata(name, data.text, data.image || title.cover), alternates: { canonical: `/title/${id}/${unit}` } };
}

export default async function IssuePage({ params, searchParams }: Props) {
  const { id, unit } = await params;
  const sp = await searchParams;
  const site = await getSite();
  return <UnitView site={site} id={id} unit={unit} found={await loadUnit(site, id, unit)} sp={sp} />;
}
