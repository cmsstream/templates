import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { loadTitle, TitleView } from "@/views/title";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ archive?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params, searchParams }: Props) {
  const site = await getSite();
  const { id } = await params;
  const pictures = (await searchParams).archive === "pictures";
  const data = await loadTitle(site, id);
  if (!data) notFound();
  return (
    <>
      {data !== "down" && (
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: titleJsonLd(data.name, data.cover, data.text, `https://${site.host}${pathOf(data)}`) }} />
      )}
      <TitleView site={site} id={id} data={data} pictures={pictures} />
    </>
  );
}
