import type { Metadata } from "next";
import { context } from "@/lib/page";
import type { Params } from "@/lib/params";
import { loadSeries, SeriesView } from "@/views/series";

export async function generateMetadata(): Promise<Metadata> {
  const { w } = await context();
  return { title: w.seriesList, alternates: { canonical: "/series" } };
}

/** The A to Z index: the catalog sorts by title, the page reads 150 titles and groups them by first letter. */
export default async function Series({ searchParams }: { searchParams: Promise<Params> }) {
  const { site } = await context();
  return <SeriesView site={site} data={await loadSeries(site, await searchParams)} />;
}
