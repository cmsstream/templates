import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadPublishers, PublishersView } from "@/views/publishers";

export async function generateMetadata(): Promise<Metadata> {
  const w = myWords((await getSite()).language);
  return { title: w.publishers, description: w.publishersHelp, alternates: { canonical: "/publishers" } };
}

export default async function Publishers() {
  const site = await getSite();
  return <PublishersView site={site} data={await loadPublishers(site)} />;
}
