import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { parseBrowse, type SP } from "@/lib/params";
import { textFor } from "@/lib/words";
import { loadSearch, SearchView } from "@/views/search";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const { q } = parseBrowse(await searchParams);
  const t = textFor((await getSite()).language);
  return { title: q ? `${t.results} “${q}”` : t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: { searchParams: Promise<SP> }) {
  const site = await getSite();
  const sp = await searchParams;
  return <SearchView site={site} sp={sp} data={await loadSearch(site, sp)} />;
}
