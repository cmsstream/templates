import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Gallery } from "@/components/eh/gallery";
import { getSite } from "@/kit/cms";
import { VIEW_COOKIE } from "@/lib/gallery";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).popularHeading };
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const site = await getSite();
  const saved = (await cookies()).get(VIEW_COOKIE)?.value;
  return <Gallery site={site} path="/popular" raw={await searchParams} savedView={saved} defaults={{ sort: "popular" }} heading={myWords(site.language).popularHeading} />;
}
