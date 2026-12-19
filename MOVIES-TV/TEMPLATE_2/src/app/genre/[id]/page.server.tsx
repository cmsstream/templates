import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "@/kit/cms";
import type { BrowseParams } from "@/views/browse";
import { genreName, GenreView, loadGenre } from "@/views/genre";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<BrowseParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const name = await genreName(await getSite(), (await params).id, (await searchParams).kind ?? "").catch(() => null);
  return name ? { title: name } : {};
}

export default async function Genre({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^\d{1,6}$/.test(id)) notFound();
  const site = await getSite();
  const data = await loadGenre(site, id, sp);
  if (!data.down && !data.name) notFound();
  return <GenreView site={site} id={id} params={sp} data={data} />;
}
