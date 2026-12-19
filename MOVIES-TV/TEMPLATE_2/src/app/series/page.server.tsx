import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import type { BrowseParams } from "@/views/browse";
import { loadSeries, SeriesView } from "@/views/lists";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).series };
}

export default async function Series({ searchParams }: { searchParams: Promise<BrowseParams> }) {
  const site = await getSite();
  const params = await searchParams;
  return <SeriesView site={site} params={params} data={await loadSeries(site, params)} />;
}
