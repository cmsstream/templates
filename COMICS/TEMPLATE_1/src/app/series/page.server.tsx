import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadSeries, SeriesView, type SeriesParams } from "@/views/series";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).allSeries };
}

export default async function SeriesIndex({ searchParams }: { searchParams: Promise<SeriesParams> }) {
  const site = await getSite();
  return <SeriesView site={site} data={await loadSeries(site, await searchParams)} />;
}
