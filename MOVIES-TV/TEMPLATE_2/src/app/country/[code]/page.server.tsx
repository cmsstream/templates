import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "@/kit/cms";
import { countryName } from "@/lib/format";
import type { BrowseParams } from "@/views/browse";
import { CountryView, countryCode, loadCountry } from "@/views/lists";

type Props = { params: Promise<{ code: string }>; searchParams: Promise<BrowseParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = countryCode((await params).code);
  return code ? { title: countryName(code, (await getSite()).language) } : {};
}

export default async function Country({ params, searchParams }: Props) {
  const code = countryCode((await params).code);
  if (!code) notFound();
  const site = await getSite();
  const sp = await searchParams;
  return <CountryView site={site} code={code} params={sp} data={await loadCountry(site, code, sp)} />;
}
