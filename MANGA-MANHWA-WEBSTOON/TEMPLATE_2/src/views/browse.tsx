// /latest and /new: the same list as the search, with a fixed sort and no filters.
import { list } from "@/catalog";
import { Results } from "@/components/results";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { readState, toQuery, type Params } from "@/lib/search-query";
import { myWords } from "@/lib/words";

export type BrowseKind = "latest" | "new";
export const BROWSE = {
  latest: { base: "/latest", sort: "updated", heading: (w: ReturnType<typeof myWords>) => w.recentlyUpdated },
  new: { base: "/new", sort: "newest", heading: (w: ReturnType<typeof myWords>) => w.recentlyAdded },
};

export async function loadBrowse(site: Site, kind: BrowseKind, params: Params) {
  const state = readState(params, null);
  const page = await list(site, { ...toQuery(state, 30), q: undefined, sort: BROWSE[kind].sort }).catch(() => null);
  return { state, page };
}
export type BrowseData = Awaited<ReturnType<typeof loadBrowse>>;

export function BrowseView({ site, kind, data }: { site: Site; kind: BrowseKind; data: BrowseData }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-lg font-extrabold tracking-tight">{BROWSE[kind].heading(w)}</h1>
      <Results base={BROWSE[kind].base} state={data.state} page={data.page} language={site.language} t={t} w={w} />
    </div>
  );
}
