import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishers } from "@/catalog";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadPublisher, PublisherView, type PublisherParams } from "@/views/publisher";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<PublisherParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pub = (await publishers(1).catch(() => [])).find((p) => p.id === id);
  return { title: pub?.name ?? myWords((await getSite()).language).publisher };
}

/** The series of one publisher. */
export default async function PublisherPage({ params, searchParams }: Props) {
  const { id } = await params;
  const site = await getSite();
  const data = await loadPublisher(site, id, await searchParams);
  if (!data) notFound();
  return <PublisherView site={site} data={data} />;
}
