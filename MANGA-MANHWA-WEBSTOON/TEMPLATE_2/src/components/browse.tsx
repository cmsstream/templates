// /latest and /new: the same list as the search, with a fixed sort and no filters.
import { list } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { readState, toQuery, type Params } from "@/lib/search-query";
import { myWords } from "@/lib/words";
import { Results } from "./results";

export async function Browse({ base, sort, heading, searchParams }: { base: string; sort: string; heading: (w: ReturnType<typeof myWords>) => string; searchParams: Promise<Params> }) {
  const site = await getSite();
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const state = readState(await searchParams, null);
  const page = await list(site, { ...toQuery(state, 30), q: undefined, sort }).catch(() => null);
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-lg font-extrabold tracking-tight">{heading(w)}</h1>
      <Results base={base} state={state} page={page} language={site.language} t={t} w={w} />
    </div>
  );
}
