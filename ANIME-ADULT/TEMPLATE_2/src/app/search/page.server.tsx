import type { Metadata } from "next";
import { context } from "@/lib/page";
import type { Params } from "@/lib/params";
import { loadSearch, SearchView } from "@/views/search";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const { t } = await context();
  const q = (await searchParams).q;
  return { title: typeof q === "string" && q.trim() ? `${t.results} ${q.trim().slice(0, 60)}` : t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: { searchParams: Promise<Params> }) {
  const { site } = await context();
  return <SearchView site={site} data={await loadSearch(site, await searchParams)} />;
}
