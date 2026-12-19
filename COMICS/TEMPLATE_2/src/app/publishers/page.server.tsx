import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadPublishers, PublishersView } from "@/views/publishers";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).publishers, alternates: { canonical: "/publishers" } };
}

export default async function Publishers({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const site = await getSite();
  return <PublishersView site={site} data={await loadPublishers(site, await searchParams)} />;
}
