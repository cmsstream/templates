import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { context } from "@/lib/context";
import { one, type SP } from "@/lib/params";
import { firstIssuePath, loadTitle, TitleView } from "@/views/title";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const { site } = await context();
  const title = await loadTitle(site, id);
  const first = title && title !== "down" && one(sp, "read") === "first" ? firstIssuePath(title) : null;
  if (first) redirect(first);
  return (
    <>
      {title && title !== "down" && (
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      )}
      <TitleView site={site} id={id} title={title} sp={sp} />
    </>
  );
}
