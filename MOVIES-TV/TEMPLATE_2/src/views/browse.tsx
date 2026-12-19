import Link from "@/components/link";
import { CatalogDown, list, type Query, type Title } from "@/catalog";
import { Down } from "@/components/empty";
import { IndexTable } from "@/components/index-table";
import { Pager } from "@/components/pager";
import { TitleCard } from "@/components/title-card";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countryName, scoreText } from "@/lib/format";
import { myWords } from "@/lib/words";

export type BrowseParams = { view?: string; sort?: string; page?: string; kind?: string };
const SORTS_FILTERED = ["popular", "score", "newest", "oldest", "az", "votes"] as const;
const SORTS_OPEN = ["trending", ...SORTS_FILTERED] as const;

const kindOf = (value?: string) => (value === "TV" ? "TV" : "MOVIE");

type Setup = { site: Site; query: Query; params: BrowseParams; fixedKind?: "MOVIE" | "TV" };
export type BrowseData = { items: Title[]; hasNext: boolean; down: boolean };

function choices({ query, params, fixedKind }: Omit<Setup, "site">) {
  const kind = fixedKind ?? kindOf(params.kind);
  const filtered = Object.keys(query).length > 0;
  const sorts: readonly string[] = filtered ? SORTS_FILTERED : SORTS_OPEN;
  const sort = sorts.includes(params.sort ?? "") ? (params.sort as string) : sorts[0];
  const view = params.view === "index" ? "index" : "grid";
  const page = Math.max(1, Number(params.page) || 1);
  return { kind, sorts, sort, view, page };
}

/** The titles of a browse page (the server and the browser use it). */
export async function loadBrowse({ site, query, params, fixedKind }: Setup): Promise<BrowseData> {
  const { kind, sort, page } = choices({ query, params, fixedKind });
  try {
    const result = await list(site, { ...query, kind, sort, page });
    return { items: result.items, hasNext: result.hasNext, down: false };
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return { items: [], hasNext: false, down: true };
  }
}

/** A browse page: tabs (kind, sort, view), the stills grid or the typographic index, and the pages. */
export function BrowseView({ site, base, query, params, fixedKind, extra, data }: Setup & {
  base: string; extra?: Record<string, string>; data: BrowseData;
}) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const { kind, sorts, sort, view, page } = choices({ query, params, fixedKind });
  const { items, hasNext, down } = data;

  const href = (change: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const all = { ...extra, kind: fixedKind ? undefined : params.kind, sort: params.sort, view: params.view, ...change };
    for (const [k, v] of Object.entries(all)) if (v) next.set(k, v);
    const s = next.toString();
    return s ? `${base}?${s}` : base;
  };

  const sortLabel: Record<string, string> = {
    trending: w.sortTrending, popular: w.sortPopular, score: w.sortScore, newest: w.sortNewest, oldest: w.sortOldest,
    az: w.sortAz, votes: w.sortVotes,
  };

  return (
    <>
      <div className="mag-tabs">
        {!fixedKind && (
          <>
            <Link href={href({ kind: undefined, page: undefined })} className="mag-tab" aria-current={kind === "MOVIE" ? "page" : undefined}>{w.films}</Link>
            <Link href={href({ kind: "TV", page: undefined })} className="mag-tab" aria-current={kind === "TV" ? "page" : undefined}>{w.series}</Link>
            <span className="mag-muted" aria-hidden="true">/</span>
          </>
        )}
        <span className="mag-small-caps">{t.sort}</span>
        {sorts.map((s) => (
          <Link key={s} href={href({ sort: s === sorts[0] ? undefined : s, page: undefined })} className="mag-tab" aria-current={s === sort ? "true" : undefined}>
            {sortLabel[s]}
          </Link>
        ))}
        <span className="mag-tabs-end">
          <Link href={href({ view: undefined })} className="mag-tab" aria-current={view === "grid" ? "true" : undefined}>{w.stillsView}</Link>
          <Link href={href({ view: "index" })} className="mag-tab" aria-current={view === "index" ? "true" : undefined}>{w.indexView}</Link>
        </span>
      </div>

      {down ? <Down t={t} href={href({})} /> : items.length === 0 ? (
        <div className="mag-empty" role="status"><p>{t.nothing}</p></div>
      ) : view === "index" ? (
        <IndexTable heads={{ title: w.titleCol, year: t.year, country: w.countryWord, score: t.scoreWord }}
          rows={items.map((i) => ({
            href: `/title/${i.id}`, name: i.name, year: i.year ? String(i.year) : "", country: i.country ? countryName(i.country, site.language) : "",
            score: scoreText(i.score), still: i.banner || i.cover,
          }))} />
      ) : (
        <ul className="mag-grid12" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {items.map((item, i) => (
            <li key={item.id} className="mag-s4">
              <TitleCard title={item} language={site.language} w={w} ratio="3/2" eager={i < 3}
                sizes="(min-width: 768px) 33vw, 100vw" />
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} hasNext={hasNext} t={t} w={w} href={(p) => href({ page: p > 1 ? String(p) : undefined })} />
    </>
  );
}
