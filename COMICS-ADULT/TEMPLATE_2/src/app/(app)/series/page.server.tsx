import type { Metadata } from "next";
import { context } from "@/lib/context";
import type { SP } from "@/lib/params";
import { loadSeries, SeriesView } from "@/views/series";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await context()).w.allSeries, alternates: { canonical: "/series" } };
}

export default async function SeriesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const { site, w } = await context();
  const sp = await searchParams;
  return <SeriesView site={site} data={await loadSeries(site, sp)} path="/series" heading={w.allSeries} />;
}
