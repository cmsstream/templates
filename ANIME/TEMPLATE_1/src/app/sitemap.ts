import type { MetadataRoute } from "next";
import { aniListAllowed, getSite } from "@/kit/cms";
import { fetchMediaPage } from "@/lib/anilist";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSite();
  const home = { url: `https://${site.host}/` };
  if (!aniListAllowed(site)) return [home];
  const pages = await Promise.all([1, 2].map((page) => fetchMediaPage({ page, perPage: 50 }).catch(() => null)));
  const ids = pages.flatMap((p) => p?.results.map((m) => m.id) ?? []).filter((id) => aniListAllowed(site, id));
  return [home, ...[...new Set(ids)].map((id) => ({ url: `https://${site.host}/anime/${id}` }))];
}
