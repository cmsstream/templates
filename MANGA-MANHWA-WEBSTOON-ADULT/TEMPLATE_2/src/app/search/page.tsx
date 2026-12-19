import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Gallery } from "@/components/eh/gallery";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { VIEW_COOKIE } from "@/lib/gallery";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = (await searchParams).q;
  const word = wordsFor((await getSite()).language).search;
  return { title: typeof q === "string" && q ? `${word}: ${q.slice(0, 60)}` : word, robots: { index: false } };
}

export default async function Search({ searchParams }: Props) {
  const site = await getSite();
  const raw = await searchParams;
  const t = wordsFor(site.language);
  const q = typeof raw.q === "string" ? raw.q.trim().slice(0, 60) : "";
  const saved = (await cookies()).get(VIEW_COOKIE)?.value;
  return <Gallery site={site} path="/search" raw={raw} savedView={saved} heading={q ? `${t.results} “${q}”` : t.search} />;
}
