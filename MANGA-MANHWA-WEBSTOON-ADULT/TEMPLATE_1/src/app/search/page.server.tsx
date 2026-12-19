import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { loadSearch, SearchView, type SearchParams } from "@/views/search";
import { myWords } from "@/lib/words";

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q = "" } = await searchParams;
  const w = myWords((await getSite()).language);
  return { title: q.trim() ? `${w.searchTitle}: ${q.trim().slice(0, 60)}` : w.searchTitle, robots: { index: false } };
}

export default async function Search({ searchParams }: Props) {
  const site = await getSite();
  return <SearchView site={site} data={await loadSearch(site, await searchParams)} />;
}
