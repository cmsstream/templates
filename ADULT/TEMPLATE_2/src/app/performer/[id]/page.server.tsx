import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { performer as ask } from "@/catalog";
import { getSite } from "@/kit/cms";
import { EntityView, loadEntity } from "@/views/entity";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await ask((await params).id).catch(() => null);
  return found ? { title: found.name, alternates: { canonical: `/performer/${found.id}` } } : { robots: { index: false } };
}

export default async function Page({ params, searchParams }: Props) {
  const site = await getSite();
  const data = await loadEntity(site, "performer", (await params).id, await searchParams);
  if (!data) notFound();
  return <EntityView site={site} data={data} />;
}
