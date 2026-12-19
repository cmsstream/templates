import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import type { DirParams } from "@/views/directory";
import { loadSearch, SearchView } from "@/views/search";

export const metadata: Metadata = { robots: { index: false } };

export default async function Search({ searchParams }: { searchParams: Promise<DirParams> }) {
  const site = await getSite();
  const params = await searchParams;
  return <SearchView site={site} params={params} data={await loadSearch(site, params)} />;
}
