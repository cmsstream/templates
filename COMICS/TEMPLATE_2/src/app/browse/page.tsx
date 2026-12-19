import type { Metadata } from "next";
import { BrowseView, type BrowseParams } from "@/components/browse-view";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).series, alternates: { canonical: "/browse" } };
}

export default async function Browse({ searchParams }: { searchParams: Promise<BrowseParams> }) {
  const site = await getSite();
  const params = await searchParams;
  const t = wordsFor(site.language), w = myWords(site.language);
  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold md:text-4xl">{params.q ? `${t.results} “${params.q.slice(0, 80)}”` : w.series}</h1>
      <BrowseView site={site} path="/browse" params={params} />
    </>
  );
}
