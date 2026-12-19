import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { VIEW_COOKIE } from "@/lib/gallery";
import { GalleryView, loadGallery } from "@/views/gallery";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = (await searchParams).q;
  const word = wordsFor((await getSite()).language).search;
  return { title: typeof q === "string" && q ? `${word}: ${q.slice(0, 60)}` : word, robots: { index: false } };
}

export default async function Search({ searchParams }: Props) {
  const site = await getSite();
  const raw = await searchParams;
  const saved = (await cookies()).get(VIEW_COOKIE)?.value;
  return <GalleryView site={site} kind="search" raw={raw} savedView={saved} data={await loadGallery(site, "search", raw)} />;
}
