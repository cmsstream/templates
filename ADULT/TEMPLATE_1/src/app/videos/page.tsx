import type { Metadata } from "next";
import { VideoBrowser } from "@/components/video-browser";
import { getSite } from "@/kit/cms";
import { parseBrowse, type SP } from "@/lib/params";
import { textFor } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: textFor((await getSite()).language).videos, alternates: { canonical: "/videos" } };
}

export default async function Videos({ searchParams }: { searchParams: Promise<SP> }) {
  const site = await getSite();
  const b = parseBrowse(await searchParams);
  return (
    <>
      <h1 className="mb-3 text-xl font-extrabold md:text-2xl">{textFor(site.language).videos}</h1>
      <VideoBrowser site={site} base="/videos" b={b} />
    </>
  );
}
