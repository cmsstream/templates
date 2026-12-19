import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import type { Params } from "@/lib/search-query";
import { myWords } from "@/lib/words";
import { loadSearch, SearchView } from "@/views/search";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const site = await getSite();
  const q = (await searchParams).q;
  return { title: typeof q === "string" && q ? `${wordsFor(site.language).results} ${q.slice(0, 60)}` : myWords(site.language).advancedSearch, robots: { index: !q } };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const site = await getSite();
  return <SearchView site={site} data={await loadSearch(site, await searchParams)} />;
}
