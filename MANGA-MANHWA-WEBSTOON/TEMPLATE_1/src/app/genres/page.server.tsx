import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { GenresView, loadGenres, type GenresSearch } from "@/views/genres";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).genreTabs };
}

export default async function Genres({ searchParams }: { searchParams: Promise<GenresSearch> }) {
  const site = await getSite();
  return <GenresView site={site} data={await loadGenres(site, await searchParams)} />;
}
