import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { CharactersView, loadCharacters, type CharactersParams } from "@/views/characters";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).characters };
}

export default async function Characters({ searchParams }: { searchParams: Promise<CharactersParams> }) {
  const site = await getSite();
  return <CharactersView site={site} data={await loadCharacters(site, await searchParams)} />;
}
