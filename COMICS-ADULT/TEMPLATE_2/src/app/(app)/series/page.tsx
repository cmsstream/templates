import type { Metadata } from "next";
import { SeriesView } from "@/components/lib/series-view";
import { context } from "@/lib/context";
import type { SP } from "@/lib/params";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await context()).w.allSeries, alternates: { canonical: "/series" } };
}

export default async function SeriesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const { w } = await context();
  return <SeriesView path="/series" sp={await searchParams} heading={w.allSeries} />;
}
