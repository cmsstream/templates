import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { ComicsView, loadComics, type ComicsParams } from "@/views/comics";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).newComics };
}

export default async function NewComics({ searchParams }: { searchParams: Promise<ComicsParams> }) {
  const site = await getSite();
  return <ComicsView site={site} data={await loadComics(site, await searchParams)} />;
}
