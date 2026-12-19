import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "@/kit/cms";
import type { DirParams } from "@/views/directory";
import { findPublisher, loadPublisher, PublisherView } from "@/views/publisher";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<DirParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findPublisher((await params).id);
  return found ? { title: found.name, description: found.text || undefined, alternates: { canonical: `/publisher/${found.id}` } } : { robots: { index: false } };
}

export default async function PublisherPage({ params, searchParams }: Props) {
  const { id } = await params;
  const site = await getSite();
  const query = await searchParams;
  const data = await loadPublisher(site, id, query);
  if (!data) notFound();
  return <PublisherView site={site} params={query} data={data} />;
}
