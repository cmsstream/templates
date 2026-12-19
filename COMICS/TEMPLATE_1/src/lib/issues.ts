import "@/lib/server-only";
import { newIssues } from "@/catalog";
import { isHidden, type Site } from "@/kit/cms";

/** The new issues, without the series that the admin hid. Throws CatalogDown. */
export async function visibleIssues(site: Site, page = 1, limit = 24) {
  const items = await newIssues(page, limit);
  return items.filter((i) => !isHidden(site, "comicvine", i.series.id));
}
