// The search page: the data (load) and the markup (view), for both builds (ADR-002).
import { ChevronDown, Search as SearchIcon } from "lucide-react";
import { facets as loadFacets, list, type Facets, type Page, type Query, type Title } from "@/catalog";
import { Frame } from "@/components/frame";
import { PostRow } from "@/components/post";
import { Notice, Pager } from "@/components/ui";
import type { Site } from "@/kit/cms";
import { ctxOf } from "@/lib/ctx";
import { FIRST_YEAR, href, paramsOf, queryFrom, SCORE_STEPS, thisYear, type Params } from "@/lib/params";
import { pick } from "@/lib/words";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

export type SearchData = { params: Params; known: Facets | null; query: Query; result: Page<Title> | null };

export async function loadSearch(site: Site, params: Params): Promise<SearchData> {
  const known = await loadFacets(site).catch(() => null);
  const query = queryFrom(params, known);
  const result = await list(site, { ...query, perPage: 20 }).catch(() => null);
  return { params, known, query, result };
}

export function SearchView({ site, data }: { site: Site; data: SearchData }) {
  const c = ctxOf(site);
  const { t, w } = c;
  const { params, known, query, result } = data;
  const page = query.page ?? 1;
  const can = (key: string) => !known || known.supports.includes(key as never);
  const filtered = !!(query.genres?.length || query.tags?.length || query.kind || query.status || query.year || query.yearTo || query.minScore || query.sort);
  const chosenGenres = new Set(many(params.genre)), chosenTags = new Set(many(params.tag));
  const tagGroups = new Map<string, { id: string; name: string }[]>();
  for (const tag of known?.tags ?? []) tagGroups.set(tag.group, [...(tagGroups.get(tag.group) ?? []), tag]);
  const years = Array.from({ length: thisYear() + 1 - FIRST_YEAR + 1 }, (_, i) => thisYear() + 1 - i);
  const base = paramsOf(query);
  const here = (n: number) => href("/search", { ...base, page: n > 1 ? n : undefined });

  return (
    <Frame>
      <h1 className="cb-h1">{query.q ? `${t.results} “${query.q}”` : t.search}</h1>
      <form key={JSON.stringify(params)} action="/search" method="get" className="cb-form" role="search">
        <div className="cb-form-top">
          <input type="search" name="q" defaultValue={one(params.q)} placeholder={t.searchFor} aria-label={t.searchFor} maxLength={100} autoComplete="off" />
          <button type="submit" className="cb-btn"><SearchIcon size={16} aria-hidden="true" />{t.find}</button>
        </div>
        {known && (
          <details className="cb-adv" open={filtered}>
            <summary>{w.advancedSearch}<ChevronDown size={16} aria-hidden="true" /></summary>
            <div className="cb-adv-body">
              {can("genres") && known.genres.length > 0 && (
                <fieldset className="cb-fieldset">
                  <legend>{t.genres}</legend>
                  <div className="cb-checks">
                    {known.genres.map((g) => (
                      <label key={g.id} className="cb-check">
                        <input type="checkbox" name="genre" value={g.id} defaultChecked={chosenGenres.has(g.id)} />{g.name}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              <div className="cb-fields">
                {can("kind") && known.kinds.length > 0 && (
                  <label className="cb-field">{t.kind}
                    <select name="kind" defaultValue={one(params.kind)}>
                      <option value="">{w.anyType}</option>
                      {known.kinds.map((k) => <option key={k} value={k}>{pick(w.kinds, k)}</option>)}
                    </select>
                  </label>
                )}
                {can("status") && known.statuses.length > 0 && (
                  <label className="cb-field">{t.status}
                    <select name="status" defaultValue={one(params.status)}>
                      <option value="">{w.anyStatus}</option>
                      {known.statuses.map((s) => <option key={s} value={s}>{pick(w.statuses, s)}</option>)}
                    </select>
                  </label>
                )}
                {can("minScore") && (
                  <label className="cb-field">{w.minScore}
                    <select name="minScore" defaultValue={one(params.minScore)}>
                      <option value="">{w.anyScore}</option>
                      {SCORE_STEPS.map((s) => <option key={s} value={s}>{(s / 10).toFixed(1)}+</option>)}
                    </select>
                  </label>
                )}
                {can("year") && (
                  <>
                    <label className="cb-field">{w.yearFrom}
                      <select name="year" defaultValue={one(params.year)}>
                        <option value="" />
                        {years.map((y) => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </label>
                    {can("yearTo") && (
                      <label className="cb-field">{w.yearTo}
                        <select name="yearTo" defaultValue={one(params.yearTo)}>
                          <option value="" />
                          {years.map((y) => <option key={y} value={y}>{y}</option>)}
                        </select>
                      </label>
                    )}
                  </>
                )}
                {can("sort") && (
                  <label className="cb-field">{w.sortBy}
                    <select name="sort" defaultValue={one(params.sort)}>
                      <option value="">{t.sortDefault}</option>
                      {known.sorts.map((s) => <option key={s} value={s}>{pick(w.sorts, s)}</option>)}
                    </select>
                  </label>
                )}
              </div>
              {can("tags") && tagGroups.size > 0 && (
                <label className="cb-field">{w.tags}
                  <select name="tag" multiple size={7} defaultValue={[...chosenTags]}>
                    {[...tagGroups].map(([group, tags]) => (
                      <optgroup key={group} label={group || w.tags}>
                        {tags.map((tag) => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </label>
              )}
              <div className="cb-form-actions">
                <button type="submit" className="cb-btn">{t.filterResults}</button>
                <a className="cb-btn cb-ghost" href="/search">{t.reset}</a>
              </div>
            </div>
          </details>
        )}
      </form>
      {!result ? (
        <Notice text={t.noCatalog} action={{ label: t.retry, href: here(page) }} />
      ) : result.items.length === 0 ? (
        <Notice text={t.nothing} action={filtered || query.q ? { label: t.reset, href: "/search" } : undefined} />
      ) : (
        <>
          <ul className="cb-rows">{result.items.map((title) => <PostRow key={title.id} title={title} c={c} />)}</ul>
          <Pager page={page} hasNext={result.hasNext} hrefFor={here} previous={t.previousShort} next={t.nextShort} w={w} />
        </>
      )}
    </Frame>
  );
}
