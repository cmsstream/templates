import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { loadBrowse, ResultsPage, type BrowseParams } from "@/views/browse";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).search, robots: { index: false } };
}

/** The same result layout as /browse. */
export default async function Search({ searchParams }: { searchParams: Promise<BrowseParams> }) {
  const site = await getSite();
  const params = await searchParams;
  return <ResultsPage site={site} path="/search" params={params} data={await loadBrowse(site, params)} />;
}
