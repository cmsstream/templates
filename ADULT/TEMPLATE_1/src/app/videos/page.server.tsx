import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { textFor } from "@/lib/words";
import { loadVideos, VideosView } from "@/views/videos";

export async function generateMetadata(): Promise<Metadata> {
  return { title: textFor((await getSite()).language).videos, alternates: { canonical: "/videos" } };
}

export default async function Videos({ searchParams }: { searchParams: Promise<SP> }) {
  const site = await getSite();
  const sp = await searchParams;
  return <VideosView site={site} sp={sp} data={await loadVideos(site, sp)} />;
}
