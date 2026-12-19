import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Browse, type BrowseParams } from "@/components/browse";
import { PageHead } from "@/components/page-head";
import { getSite } from "@/kit/cms";
import { countryName } from "@/lib/format";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ code: string }>; searchParams: Promise<BrowseParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = (await params).code.toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? { title: countryName(code, (await getSite()).language) } : {};
}

export default async function Country({ params, searchParams }: Props) {
  const code = (await params).code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) notFound();
  const site = await getSite();
  return (
    <>
      <PageHead eyebrow={myWords(site.language).byCountry} title={countryName(code, site.language)} />
      <Browse site={site} base={`/country/${code}`} query={{ country: code }} params={await searchParams} />
    </>
  );
}
