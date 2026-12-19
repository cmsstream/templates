import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import type { RawParams } from "@/lib/params";
import { loadSearch, SearchView } from "@/views/search";

export async function generateMetadata(): Promise<Metadata> {
  return { title: labelsFor(await getSite()).t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: { searchParams: Promise<RawParams> }) {
  const site = await getSite();
  return <SearchView site={site} data={await loadSearch(site, await searchParams)} />;
}
