import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogDown, details, pathOf } from "@/catalog";
import { CatalogDownNote } from "@/components/catalog-down";
import { TitleView } from "@/components/title-view";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { loadTitle } from "@/lib/title-data";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ season?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.banner || title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params, searchParams }: Props) {
  const site = await getSite();
  const [{ id }, { season }] = await Promise.all([params, searchParams]);
  const found = await loadTitle(site, id, season).catch((e) => (e instanceof CatalogDown ? ("down" as const) : Promise.reject(e)));
  if (found === "down") return <div className="pt-[var(--hdr)]"><h1 className="sr-only" dir="auto">{site.name}</h1><CatalogDownNote language={site.language} /></div>;
  if (!found) notFound();
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(found.title.name, found.title.cover, found.title.text, `https://${site.host}${pathOf(found.title)}`) }} />
      <TitleView {...found} language={site.language} modal={false} />
    </>
  );
}
