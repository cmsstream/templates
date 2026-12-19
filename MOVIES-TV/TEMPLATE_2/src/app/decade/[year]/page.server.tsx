import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "@/kit/cms";
import { decadeText } from "@/lib/format";
import { myWords } from "@/lib/words";
import type { BrowseParams } from "@/views/browse";
import { DecadeView, decadeStart, loadDecade } from "@/views/lists";

type Props = { params: Promise<{ year: string }>; searchParams: Promise<BrowseParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const from = decadeStart((await params).year);
  return from ? { title: decadeText(from, myWords((await getSite()).language)) } : {};
}

export default async function Decade({ params, searchParams }: Props) {
  const from = decadeStart((await params).year);
  if (from === null) notFound();
  const site = await getSite();
  const sp = await searchParams;
  return <DecadeView site={site} from={from} params={sp} data={await loadDecade(site, from, sp)} />;
}
