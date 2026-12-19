import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { loadTitle, TitleDown, TitleView } from "@/views/title";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ order?: string; page?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params, searchParams }: Props) {
  const site = await getSite();
  const { id } = await params;
  const title = await loadTitle(site, id);
  if (title === "down") return <TitleDown site={site} retry={`/title/${id}`} />;
  if (!title) notFound();
  const q = await searchParams;
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      <TitleView site={site} title={title} order={q.order} page={q.page} />
    </>
  );
}
