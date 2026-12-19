import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, pathOf } from "@/catalog";
import { Watch } from "@/components/watch";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { labelsFor } from "@/lib/labels";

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
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return (
      <div className="mx-auto grid max-w-xl place-items-center gap-4 rounded-2xl border p-10 text-center">
        <h1 className="text-2xl font-bold">{labels.t.details}</h1>
        <p role="alert">{labels.t.noCatalog}</p>
        <Link href={`/title/${encodeURIComponent(id)}`} className="kit-button">{labels.t.retry}</Link>
      </div>
    );
  }
  if (!title) notFound();
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      <Watch title={title} labels={labels} />
    </>
  );
}
