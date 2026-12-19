import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { BrowseView, loadBrowse, type BrowseParams } from "@/views/browse";

type Props = { params: Promise<{ kind: string }>; searchParams: Promise<BrowseParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  const m = myWords((await getSite()).language);
  return { title: kind === "series" ? m.series : m.films, alternates: { canonical: `/browse/${kind}` } };
}

export default async function BrowsePage({ params, searchParams }: Props) {
  const { kind } = await params;
  if (kind !== "films" && kind !== "series") notFound();
  const site = await getSite();
  return <BrowseView site={site} slug={kind} data={await loadBrowse(site, kind, await searchParams)} />;
}
