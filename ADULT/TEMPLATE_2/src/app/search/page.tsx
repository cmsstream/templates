import type { Metadata } from "next";
import { channel as askChannel, facets as askFacets, list, performer as askPerformer, type Facets } from "@/catalog";
import { FilterLine } from "@/components/filter-line";
import { Pager } from "@/components/pager";
import { DownNote, EmptyNote } from "@/components/states";
import { VideoGrid } from "@/components/video-grid";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countText } from "@/lib/format";
import { hrefOf, readState, tagIds, toQuery } from "@/lib/search-state";
import { myWords } from "@/lib/words";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const site = await getSite();
  const { q } = readState(await searchParams);
  const t = wordsFor(site.language);
  return { title: q ? `${t.results} ${q}` : t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language);
  const raw = await searchParams;
  const facets: Facets | null = await askFacets(site).catch(() => null);
  const state = readState(raw, facets?.sorts);
  const [found, chosenChannel, chosenPerformer] = await Promise.all([
    list(site, toQuery(state)).catch(() => null),
    state.channel ? askChannel(state.channel).catch(() => null) : null,
    state.performer ? askPerformer(state.performer).catch(() => null) : null,
  ]);
  const href = (n: number) => hrefOf("/search", { ...state, page: n });
  const here = hrefOf("/search", state);

  // Related searches: the tags of these results, as text links that add the tag to this search.
  const ids = tagIds(facets);
  const counts = new Map<string, number>();
  for (const item of found?.items ?? []) for (const name of item.tags) counts.set(name, (counts.get(name) ?? 0) + 1);
  const related = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([name]) => ({ name, id: ids.get(name.toLowerCase()) }))
    .filter((r) => r.id && !state.tags.includes(r.id));

  const pager = found && <Pager page={found.page} hasNext={found.hasNext} total={found.total} href={href} w={w} language={site.language} />;
  return (
    <>
      <div className="xv-bar">
        <h1 className="xv-h1">
          {state.q ? `${t.results} “${state.q}”` : t.search}
          {found?.total ? <small>{countText(found.total, site.language)} {w.videos}</small> : null}
        </h1>
        {pager}
      </div>
      {facets && <FilterLine base="/search" state={state} facets={facets} w={w} t={t} channelName={chosenChannel?.name} performerName={chosenPerformer?.name} />}
      {related.length > 0 && (
        <p className="xv-related-searches">
          <span>{w.relatedSearches}:</span>
          {related.map((r) => <a key={r.name} href={hrefOf("/search", { ...state, tags: [...state.tags, r.id!], page: 1 })} dir="auto">{r.name}</a>)}
        </p>
      )}
      {!found ? <DownNote t={t} href={here} /> : found.items.length === 0 ? <EmptyNote t={t} w={w} reset="/search" /> : (
        <>
          <VideoGrid items={found.items} w={w} language={site.language} />
          <div className="xv-pager-foot">{pager}</div>
        </>
      )}
    </>
  );
}
