import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadBrowse, ResultsPage, type BrowseParams } from "@/views/browse";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).series, alternates: { canonical: "/browse" } };
}

export default async function Browse({ searchParams }: { searchParams: Promise<BrowseParams> }) {
  const site = await getSite();
  const params = await searchParams;
  return <ResultsPage site={site} path="/browse" params={params} data={await loadBrowse(site, params)} />;
}
