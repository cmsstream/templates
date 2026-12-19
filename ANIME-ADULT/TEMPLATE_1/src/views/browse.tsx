import { facets as getFacets, list } from "@/catalog";
import { Results } from "@/components/results";
import type { Site } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import { parseFilters, type RawParams } from "@/lib/params";

export async function loadBrowse(site: Site, raw: RawParams) {
  const facets = await getFacets(site).catch(() => null);
  const query = parseFilters(raw, facets);
  const page = await list(site, query).catch(() => null);
  return { facets, query, page };
}
export type BrowseData = Awaited<ReturnType<typeof loadBrowse>>;

export function BrowseView({ site, data }: { site: Site; data: BrowseData }) {
  const labels = labelsFor(site);
  return (
    <div className="mx-auto flex max-w-[110rem] flex-col gap-4">
      <h1 className="text-2xl font-bold md:text-3xl">{labels.w.browse}</h1>
      <Results base="/browse" query={data.query} facets={data.facets} page={data.page} labels={labels} />
    </div>
  );
}
