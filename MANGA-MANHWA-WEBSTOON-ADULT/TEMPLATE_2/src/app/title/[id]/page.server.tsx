import type { Metadata } from "next";
import { details, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";
import { titleMetadata } from "@/kit/seo";
import { loadTitle, TitleView } from "@/views/title";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ cp?: string; co?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params, searchParams }: Props) {
  const site = await getSite();
  const { id } = await params;
  const { cp, co } = await searchParams;
  return <TitleView site={site} id={id} data={await loadTitle(site, id)} cp={cp} co={co} jsonLd />;
}
