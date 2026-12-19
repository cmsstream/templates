import type { Metadata } from "next";
import { Browse, type BrowseParams } from "@/components/browse";
import { PageHead } from "@/components/page-head";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).series };
}

export default async function Series({ searchParams }: { searchParams: Promise<BrowseParams> }) {
  const site = await getSite();
  return (
    <>
      <PageHead title={myWords(site.language).series} />
      <Browse site={site} base="/series" query={{}} params={await searchParams} fixedKind="TV" />
    </>
  );
}
