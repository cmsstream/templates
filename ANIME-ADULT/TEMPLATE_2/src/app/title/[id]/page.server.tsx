import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import type { Params } from "@/lib/params";
import { loadTitle, TitleView } from "@/views/title";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Params> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params, searchParams }: Props) {
  const site = await getSite();
  const id = (await params).id;
  const all = (await searchParams).all === "1";
  const title = await loadTitle(site, id);
  if (!title) notFound();
  const ld = title === "down" ? null : (
    <script type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
  );
  return <TitleView site={site} id={id} data={title} all={all} extra={ld} />;
}
