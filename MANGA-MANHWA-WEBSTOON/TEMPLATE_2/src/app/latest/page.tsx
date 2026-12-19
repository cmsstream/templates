import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { Browse } from "@/components/browse";
import type { Params } from "@/lib/search-query";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).recentlyUpdated, alternates: { canonical: "/latest" } };
}

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <Browse base="/latest" sort="updated" heading={(w) => w.recentlyUpdated} searchParams={searchParams} />;
}
