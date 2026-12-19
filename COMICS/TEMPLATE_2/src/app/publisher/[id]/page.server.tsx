import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "@/kit/cms";
import type { BrowseParams } from "@/views/browse";
import { loadProfile, loadPublisher, PublisherView } from "@/views/publisher";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<BrowseParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await loadProfile(await getSite(), (await params).id);
  return found?.name ? { title: found.name, description: found.text || undefined } : { robots: { index: false } };
}

export default async function PublisherPage({ params, searchParams }: Props) {
  const { id } = await params;
  const site = await getSite();
  const data = await loadPublisher(site, id, await searchParams);
  if (!data) notFound();
  return <PublisherView site={site} id={id} data={data} />;
}
