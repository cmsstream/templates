import Link from "@/components/link";
import { Search } from "lucide-react";
import { CatalogDown, facets, list, publishers, type Page, type Title } from "@/catalog";
import type { Publisher } from "@/catalog";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { fmtNumber, href, sortLabel } from "@/lib/cf";
import { fill, myWords } from "@/lib/words";
import { Pager } from "@/components/cf/pager";
import { SeriesRow, type RowMode } from "@/components/cf/series-row";
import { SoftForm } from "@/components/cf/soft-form";

export type DirParams = { q?: string; maker?: string; sort?: string; page?: string; view?: string };
const MODES: RowMode[] = ["detailed", "banners", "text"];
const PER_PAGE = 20;

export async function loadDirectory(site: Site, params: DirParams, fixedMaker?: string) {
  const q = (params.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number(params.page) || 1);
  const [filters, makers, result] = await Promise.all([
    facets(site).catch(() => null),
    fixedMaker ? Promise.resolve<Publisher[]>([]) : publishers().catch(() => [] as Publisher[]),
    list(site, { q, maker: fixedMaker || params.maker || undefined, sort: params.sort || undefined, page, perPage: PER_PAGE })
      .catch((e) => (e instanceof CatalogDown ? ("down" as const) : ("down" as const))),
  ]);
  return { filters, makers, result };
}
export type DirectoryData = Awaited<ReturnType<typeof loadDirectory>>;

/** The directory listing: filter form, view switch, letter bar (only when sorted by title), rows and pages. */
export function DirectoryView({ site, base, params, fixedMaker, data: loaded }: { site: Site; base: string; params: DirParams; fixedMaker?: string; data: DirectoryData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  const q = (params.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number(params.page) || 1);
  const view: RowMode = MODES.includes(params.view as RowMode) ? (params.view as RowMode) : "detailed";
  const { filters, makers, result } = loaded;
  const sorts = filters?.sorts ?? [];
  const sort = sorts.includes(params.sort ?? "") ? (params.sort as string) : sorts[0] ?? "";
  const keep = { q: q || undefined, maker: fixedMaker ? undefined : params.maker || undefined, sort: params.sort || undefined, view: view === "detailed" ? undefined : view };
  const retry = href(base, { ...keep, page: page > 1 ? page : undefined });

  if (result === "down") {
    return <div className="cf-panel cf-bubble cf-empty" role="status"><p>{t.noCatalog}</p><Link className="cf-btn" href={retry}>{t.retry}</Link></div>;
  }
  const data = result as Page<Title>;
  const alpha = sort === "az" || sort === "za";
  const seen = new Set<string>();
  const rows = data.items.map((title) => {
    const letter = title.name.trim().charAt(0).toUpperCase();
    const first = alpha && /\p{L}|\d/u.test(letter) && !seen.has(letter);
    if (first) seen.add(letter);
    return { title, letter, anchor: first ? `letter-${letter}` : undefined };
  });

  return (
    <>
      <SoftForm action={base} role="search" className="cf-panel cf-filter" key={`${q}|${params.maker ?? ""}|${sort}|${view}`}>
        <label className="cf-field cf-field-wide"><span>{t.search}</span>
          <span className="cf-input-wrap"><Search size={16} aria-hidden />
            <input type="search" name="q" defaultValue={q} placeholder={t.searchPlaceholder} maxLength={80} /></span>
        </label>
        {!fixedMaker && makers.length > 0 && (
          <label className="cf-field"><span>{w.publisher}</span>
            <select name="maker" defaultValue={params.maker ?? ""}>
              <option value="">{w.allPublishers}</option>
              {makers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
        )}
        {sorts.length > 0 && (
          <label className="cf-field"><span>{t.sort}</span>
            <select name="sort" defaultValue={sort}>{sorts.map((s) => <option key={s} value={s}>{sortLabel(w, s)}</option>)}</select>
          </label>
        )}
        {view !== "detailed" && <input type="hidden" name="view" value={view} />}
        <div className="cf-filter-actions">
          <button className="cf-btn cf-btn-primary" type="submit">{w.apply}</button>
          <Link className="cf-btn" href={fixedMaker ? base : href(base, { view: keep.view })}>{t.reset}</Link>
        </div>
      </SoftForm>

      <div className="cf-toolbar">
        <p className="cf-muted" aria-live="polite">{data.total !== null && data.total > 0 ? fill(w.seriesCount, fmtNumber(site.language, data.total)) : ""}</p>
        <nav className="cf-views" aria-label={w.view}>
          {MODES.map((m) => (
            <Link key={m} href={href(base, { ...keep, view: m === "detailed" ? undefined : m, page: undefined })} aria-current={m === view ? "true" : undefined}>
              {m === "detailed" ? w.viewDetailed : m === "banners" ? w.viewBanners : w.viewText}
            </Link>
          ))}
        </nav>
      </div>

      {alpha && seen.size > 1 && (
        <nav className="cf-letters" aria-label={w.jumpLetter}>
          {[...seen].map((l) => <a key={l} href={`#letter-${l}`}>{l}</a>)}
        </nav>
      )}

      {rows.length === 0 ? (
        <div className="cf-panel cf-bubble cf-empty" role="status"><p>{t.nothing}</p><Link className="cf-btn" href={fixedMaker ? base : base}>{t.reset}</Link></div>
      ) : (
        <ul className={`cf-list cf-list-${view}`}>
          {rows.map(({ title, anchor }, i) => (
            <SeriesRow key={title.id} title={title} mode={view} w={w} language={site.language} anchor={anchor} eager={i < 2} />
          ))}
        </ul>
      )}
      <Pager base={base} params={{ ...keep, page: undefined }} page={data.page} hasNext={data.hasNext} t={t} w={w} />
    </>
  );
}
