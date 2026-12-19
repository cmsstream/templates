import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { performer } from "@/catalog";
import { getSite } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { EntityView, loadEntity } from "@/views/entity";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await performer((await params).id).catch(() => null);
  return found ? { title: found.name, description: found.text.slice(0, 160) || undefined } : { robots: { index: false } };
}

export default async function Page({ params, searchParams }: Props) {
  const site = await getSite();
  const { id } = await params;
  const sp = await searchParams;
  const data = await loadEntity("performer", site, id, sp);
  if (!data) notFound();
  return <EntityView kind="performer" site={site} sp={sp} data={data} />;
}
