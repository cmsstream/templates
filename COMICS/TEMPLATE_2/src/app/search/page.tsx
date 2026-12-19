import type { Metadata } from "next";
import { BrowseView, type BrowseParams } from "@/components/browse-view";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).search, robots: { index: false } };
}

/** The same result layout as /browse. */
export default async function Search({ searchParams }: { searchParams: Promise<BrowseParams> }) {
  const site = await getSite();
  const params = await searchParams;
  const t = wordsFor(site.language);
  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold md:text-4xl">{params.q ? `${t.results} “${params.q.slice(0, 80)}”` : t.search}</h1>
      <BrowseView site={site} path="/search" params={params} />
    </>
  );
}
