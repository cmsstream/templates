import type { Metadata } from "next";
import { context } from "@/lib/context";
import { one, type SP } from "@/lib/params";
import { SearchView } from "@/views/search";
import { loadSeries } from "@/views/series";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const { t } = await context();
  const q = one(await searchParams, "q").slice(0, 60);
  return { title: q ? `${t.searchResultsFor} ${q}` : t.search, robots: { index: false } };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { site } = await context();
  return <SearchView site={site} sp={sp} data={await loadSeries(site, sp)} />;
}
