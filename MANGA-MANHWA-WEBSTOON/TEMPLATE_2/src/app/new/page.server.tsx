import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import type { Params } from "@/lib/search-query";
import { myWords } from "@/lib/words";
import { BrowseView, loadBrowse } from "@/views/browse";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).recentlyAdded, alternates: { canonical: "/new" } };
}

export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  const site = await getSite();
  return <BrowseView site={site} kind="new" data={await loadBrowse(site, "new", await searchParams)} />;
}
