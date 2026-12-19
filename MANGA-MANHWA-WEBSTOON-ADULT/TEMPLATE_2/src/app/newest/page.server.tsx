import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getSite } from "@/kit/cms";
import { VIEW_COOKIE } from "@/lib/gallery";
import { myWords } from "@/lib/words";
import { GalleryView, loadGallery } from "@/views/gallery";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).newestHeading };
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const site = await getSite();
  const raw = await searchParams;
  const saved = (await cookies()).get(VIEW_COOKIE)?.value;
  return <GalleryView site={site} kind="newest" raw={raw} savedView={saved} data={await loadGallery(site, "newest", raw)} />;
}
