import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { readState } from "@/lib/search-state";
import { loadSearch, SearchView } from "@/views/search";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const site = await getSite();
  const { q } = readState(await searchParams);
  const t = wordsFor(site.language);
  return { title: q ? `${t.results} ${q}` : t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: Props) {
  const site = await getSite();
  return <SearchView site={site} data={await loadSearch(site, await searchParams)} />;
}
