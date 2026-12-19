import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Browse, type BrowseParams } from "@/components/browse";
import { PageHead } from "@/components/page-head";
import { getSite } from "@/kit/cms";
import { decadeText } from "@/lib/format";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ year: string }>; searchParams: Promise<BrowseParams> };
const start = (value: string) => {
  const year = Number(value);
  return /^\d{4}$/.test(value) && year >= 1890 && year <= 2100 ? Math.floor(year / 10) * 10 : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const from = start((await params).year);
  return from ? { title: decadeText(from, myWords((await getSite()).language)) } : {};
}

export default async function Decade({ params, searchParams }: Props) {
  const { year } = await params;
  const from = start(year);
  if (from === null) notFound();
  const site = await getSite();
  const w = myWords(site.language);
  return (
    <>
      <PageHead eyebrow={w.byDecade} title={decadeText(from, w)} />
      <Browse site={site} base={`/decade/${from}`} query={{ year: from, yearTo: from + 9 }} params={await searchParams} />
    </>
  );
}
