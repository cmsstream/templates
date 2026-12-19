// The gallery index: search box, display switch, result table, page bars. Used by the front page, /search, /popular, /newest.
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { facets as getFacets, list, type Facets, type Page, type Query, type Title } from "@/catalog";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href, pageOf, readState, toQuery, viewOf, groupMap, VIEWS, type Raw, type View } from "@/lib/gallery";
import { myWords } from "@/lib/words";
import { Pager } from "./pager";
import { Compact, Extended, Minimal, Thumbnails } from "./results";
import { SearchPanel } from "./search-panel";
import { ViewSwitch } from "./view-switch";
import { MiniList } from "./mini-list";

export async function Gallery({ site, path, raw, savedView, defaults = {}, heading, withMini = false }: {
  site: Site; path: string; raw: Raw; savedView?: string; defaults?: Query; heading: string; withMini?: boolean;
}) {
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  const facets: Facets | null = await getFacets(site).catch(() => null);
  const state = readState(raw, facets);
  const view = viewOf(raw, savedView);
  const page = pageOf(raw);
  const pageData: Page<Title> | null = await list(site, toQuery(state, page, defaults)).catch(() => null);
  const plain = !Object.keys(state).length && page === 1;
  const mini = withMini && plain
    ? await Promise.all([list(site, { sort: "popular", perPage: 8 }).catch(() => null), list(site, { sort: "newest", perPage: 8 }).catch(() => null)])
    : null;
  const ctx = { t, m, language: site.language, groups: groupMap(facets) };
  const eager = view === "thumbnail" ? 6 : view === "extended" ? 3 : 8;
  const withState = { ...state, mode: view };
  const sortOf = state.sort ?? defaults.sort ?? "";
  const hrefs = Object.fromEntries(VIEWS.map((v) => [v, href(path, { ...state, mode: v }, { page: page > 1 ? page : undefined })])) as Record<View, string>;

  return (
    <div className="eh-index">
      <h1 className="eh-h1" dir="auto">{heading}</h1>
      {facets && (
        <SearchPanel heading={heading} view={view} state={{ ...state, ...(sortOf && !state.sort ? { sort: sortOf } : {}) }}
          facets={{ kinds: facets.kinds, countries: facets.countries, statuses: facets.statuses, sorts: facets.sorts,
            genres: facets.genres.map((g) => g.id), tags: facets.tags.map((x) => x.id) }} />
      )}
      {!pageData ? (
        <div className="eh-box eh-pad eh-empty" role="status">
          <p>{t.noCatalog}</p>
          <Link href={href(path, withState, { page })} className="eh-btn" prefetch={false}><RefreshCw size={13} aria-hidden="true" /> {t.retry}</Link>
        </div>
      ) : (
        <>
          <div className="eh-bar">
            <Pager path={path} state={state} view={view} page={page} hasNext={pageData.hasNext} t={t} m={m} id="jump-top" />
            <ViewSwitch view={view} hrefs={hrefs} />
          </div>
          {pageData.items.length === 0 ? (
            <div className="eh-box eh-pad eh-empty" role="status">
              <p>{t.nothing}</p>
              <Link href="/search" className="eh-btn" prefetch={false}>{m.clearBtn}</Link>
            </div>
          ) : (
            <div className="eh-box eh-results">
              {view === "minimal" && <Minimal items={pageData.items} ctx={ctx} />}
              {view === "compact" && <Compact items={pageData.items} ctx={ctx} eager={eager} />}
              {view === "extended" && <Extended items={pageData.items} ctx={ctx} eager={eager} />}
              {view === "thumbnail" && <Thumbnails items={pageData.items} ctx={ctx} eager={eager} />}
            </div>
          )}
          <div className="eh-bar">
            <Pager path={path} state={state} view={view} page={page} hasNext={pageData.hasNext} t={t} m={m} id="jump-bottom" />
          </div>
        </>
      )}
      {mini && (
        <div className="eh-two">
          <MiniList title={m.popularHeading} more="/popular" items={mini[0]?.items} ctx={ctx} />
          <MiniList title={m.newestHeading} more="/newest" items={mini[1]?.items} ctx={ctx} />
        </div>
      )}
    </div>
  );
}
