import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { loadSearch, SearchView, type SearchParams } from "@/views/search";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const { q } = await searchParams;
  const t = wordsFor((await getSite()).language);
  return { title: q ? `${t.searchResultsFor} ${q.slice(0, 60)}` : t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const site = await getSite();
  return <SearchView site={site} data={await loadSearch(site, await searchParams)} />;
}
