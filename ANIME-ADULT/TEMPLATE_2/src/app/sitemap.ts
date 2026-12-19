import type { MetadataRoute } from "next";
import { list, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSite();
  const pages = await Promise.all([1, 2].map((page) => list(site, { page, sort: "popular" }).catch(() => null)));
  const paths = new Set(pages.flatMap((p) => p?.items.map(pathOf) ?? []));
  return [{ url: `https://${site.host}/` }, ...[...paths].map((path) => ({ url: `https://${site.host}${path}` }))];
}
