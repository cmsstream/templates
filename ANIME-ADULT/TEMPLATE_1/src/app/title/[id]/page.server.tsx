import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { Watch } from "@/components/watch";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { labelsFor } from "@/lib/labels";
import { loadWatch, WatchDown } from "@/views/watch";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params }: Props) {
  const site = await getSite();
  const labels = labelsFor(site);
  const { id } = await params;
  const title = await loadWatch(site, id);
  if (title === "down") return <WatchDown labels={labels} to={`/title/${encodeURIComponent(id)}`} />;
  if (!title) notFound();
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      <Watch title={title} labels={labels} />
    </>
  );
}
