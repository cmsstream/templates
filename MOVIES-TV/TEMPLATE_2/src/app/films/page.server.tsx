import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import type { BrowseParams } from "@/views/browse";
import { FilmsView, loadFilms } from "@/views/lists";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).films };
}

export default async function Films({ searchParams }: { searchParams: Promise<BrowseParams> }) {
  const site = await getSite();
  const params = await searchParams;
  return <FilmsView site={site} params={params} data={await loadFilms(site, params)} />;
}
