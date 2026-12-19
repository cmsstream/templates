import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadNew, NewView, type NewParams } from "@/views/new";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).newPopular, alternates: { canonical: "/new" } };
}

export default async function NewPage({ searchParams }: { searchParams: Promise<NewParams> }) {
  const site = await getSite();
  return <NewView site={site} data={await loadNew(site, await searchParams)} />;
}
