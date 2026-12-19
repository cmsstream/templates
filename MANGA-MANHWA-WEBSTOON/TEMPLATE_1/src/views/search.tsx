import Link from "@/components/link";
import { X } from "lucide-react";
import { facets, list, pathOf, type Facets, type Page, type Query, type Title } from "@/catalog";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { Container, Down, Empty, Pager } from "@/components/parts";
import { Cover } from "@/components/cover";
import { SearchBox } from "@/components/search-box";
import { accent, authorLine, compact, countryWord, href, kindWord, sortWord, statusWord, type Params } from "@/lib/ui";
import { fill, myWords } from "@/lib/words";

export type SearchParams = Record<"q" | "genre" | "tag" | "status" | "country" | "kind" | "year" | "yearTo" | "minScore" | "sort" | "page", string | undefined>;

const select = "h-11 w-full min-w-0 rounded-full border border-border bg-background px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[var(--brand)]";
const number = (value: string | undefined, min: number, max: number) => {
  const n = Number(value);
  return value && Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : undefined;
};

export type SearchData = { filters: Facets | null; params: Params; page: number; result: Page<Title> | null };

/** The filters of the address (only the values that the catalog knows) and the list of titles. */
export async function loadSearch(site: Site, raw: SearchParams): Promise<SearchData> {
  const filters = await facets(site).catch(() => null);
  const known = (list: string[], v?: string) => (v && list.includes(v) ? v : undefined);
  const q = (raw.q ?? "").trim().slice(0, 100);
  const genre = known(filters?.genres.map((g) => g.name) ?? (raw.genre ? [raw.genre] : []), raw.genre);
  const tag = known(filters?.tags.map((g) => g.name) ?? (raw.tag ? [raw.tag] : []), raw.tag);
  const status = known(filters?.statuses ?? [], raw.status), country = known(filters?.countries ?? [], raw.country);
  const kind = known(filters?.kinds ?? [], raw.kind), sort = known(filters?.sorts ?? [], raw.sort);
  const year = number(raw.year, 1900, 2100), yearTo = number(raw.yearTo, 1900, 2100), minScore = number(raw.minScore, 1, 100);
  const page = Math.max(1, Math.min(200, Number(raw.page) || 1));
  const params: Params = { q, genre, tag, status, country, kind, year, yearTo, minScore, sort };
  const query: Query = {
    q: q || undefined, genres: genre ? [genre] : undefined, tags: tag ? [tag] : undefined, status, country, kind, year, yearTo, minScore, sort, page, perPage: 20,
  };
  const result = await list(site, query).catch(() => null);
  return { filters, params, page, result };
}

export function SearchView({ site, data }: { site: Site; data: SearchData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  const { filters, params, page, result } = data;
  const has = (name: keyof Query) => !filters || filters.supports.includes(name);
  const { q, genre, tag, status, country, kind, sort, year, yearTo, minScore } = params as {
    q: string; genre?: string; tag?: string; status?: string; country?: string; kind?: string; sort?: string; year?: number; yearTo?: number; minScore?: number;
  };
  const chips: { label: string; key: string }[] = [
    ...(genre ? [{ label: genre, key: "genre" }] : []), ...(tag ? [{ label: tag, key: "tag" }] : []),
    ...(status ? [{ label: statusWord(w, status), key: "status" }] : []), ...(country ? [{ label: countryWord(w, country), key: "country" }] : []),
    ...(kind ? [{ label: kindWord(w, kind), key: "kind" }] : []), ...(year ? [{ label: `${w.yearFrom}: ${year}`, key: "year" }] : []),
    ...(yearTo ? [{ label: `${w.yearTo}: ${yearTo}`, key: "yearTo" }] : []), ...(minScore ? [{ label: `${w.minScore}: ${minScore}`, key: "minScore" }] : []),
  ];
  const heading = q ? `${t.results} “${q}”` : sort === "popular" ? t.popular : t.search;
  const more = Boolean(tag || year || yearTo || minScore);
  return (
    <Container className="py-6 md:py-8">
      <h1 className="mb-4 line-clamp-2 text-2xl font-black tracking-tight md:text-4xl" dir="auto">{heading}</h1>
      <form action="/search" method="get" role="search" className="grid gap-3">
        <div className="flex gap-2">
          <SearchBox defaultValue={q} big className="min-w-0 flex-1" />
          <button className="kit-button !h-14 !rounded-full !px-6">{t.find}</button>
        </div>
        <Bar filters={filters} has={has} values={{ genre, status, country, kind, sort }} w={w} t={t} />
        {has("tags") || has("year") || has("minScore") ? (
          <details open={more} className="group">
            <summary className="inline-flex min-h-8 cursor-pointer items-center text-sm font-bold text-muted-foreground hover:text-foreground">{w.moreFilters}</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {has("tags") && filters && (
                <label className="grid gap-1 text-xs font-bold text-muted-foreground">{w.tag}
                  <select name="tag" defaultValue={tag ?? ""} className={select}>
                    <option value="">{w.all}</option>
                    {filters.tags.map((x) => <option key={x.id} value={x.name}>{x.name}</option>)}
                  </select>
                </label>
              )}
              {has("year") && <label className="grid gap-1 text-xs font-bold text-muted-foreground">{w.yearFrom}
                <input name="year" type="number" inputMode="numeric" min={1900} max={2100} defaultValue={year ?? ""} className={select} /></label>}
              {has("yearTo") && <label className="grid gap-1 text-xs font-bold text-muted-foreground">{w.yearTo}
                <input name="yearTo" type="number" inputMode="numeric" min={1900} max={2100} defaultValue={yearTo ?? ""} className={select} /></label>}
              {has("minScore") && <label className="grid gap-1 text-xs font-bold text-muted-foreground">{w.minScore}
                <input name="minScore" type="number" inputMode="numeric" min={1} max={100} defaultValue={minScore ?? ""} className={select} /></label>}
            </div>
          </details>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <button className="kit-button !h-11 !rounded-full">{w.apply}</button>
          {(chips.length > 0 || q) && <Link href="/search" className="inline-flex h-11 items-center rounded-full px-4 text-sm font-bold text-muted-foreground hover:text-foreground">{t.reset}</Link>}
        </div>
      </form>
      {chips.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label={t.filters}>
          {chips.map((c) => (
            <li key={c.key}>
              <Link href={href("/search", { ...params, [c.key]: undefined })} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-secondary ps-4 pe-3 text-sm font-bold hover:bg-border">
                {c.label}<X size={14} aria-hidden="true" /><span className="sr-only">{t.close}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 border-t border-border">
        {!result ? <div className="mt-6"><Down t={t} retry={href("/search", { ...params, page })} /></div>
          : !result.items.length ? <div className="mt-6"><Empty text={t.nothing} action={{ href: "/search", label: t.reset }} /></div>
          : (
            <ul>
              {result.items.map((x, i) => (
                <li key={x.id} className="border-b border-border">
                  <Link href={pathOf(x)} title={x.name} className="group flex gap-4 py-4 focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
                    <span className="block w-24 shrink-0 overflow-hidden rounded-xl sm:w-28">
                      <Cover src={x.cover} name={x.name} color={x.color} eager={i < 4} size={224} />
                    </span>
                    <span className="min-w-0 flex-1 self-center">
                      <span className="line-clamp-2 text-lg font-black leading-snug group-hover:underline" dir="auto">{x.name}</span>
                      {authorLine(x) && <span className="mt-0.5 block truncate text-sm text-muted-foreground">{authorLine(x)}</span>}
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm">
                        {x.genres[0] && <span className="font-bold" style={{ color: accent(x.color) }}>{x.genres.slice(0, 2).join(" · ")}</span>}
                        {statusWord(w, x.status) && <span className="text-muted-foreground">{statusWord(w, x.status)}</span>}
                        {x.popularity ? <span className="text-muted-foreground">{fill(w.readers, compact(site.language, x.popularity))}</span> : null}
                      </span>
                      {x.text && <span className="mt-2 line-clamp-2 hidden text-sm text-muted-foreground md:[display:-webkit-box]" dir="auto">{x.text}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
      </div>
      {result && <Pager path="/search" params={params} page={page} hasNext={result.hasNext} t={t} w={w} />}
    </Container>
  );
}

/** The compact bar of selects. Only the filters that the catalog supports. */
function Bar({ filters, has, values, w, t }: {
  filters: Facets | null; has: (name: keyof Query) => boolean; w: ReturnType<typeof myWords>; t: ReturnType<typeof wordsFor>;
  values: { genre?: string; status?: string; country?: string; kind?: string; sort?: string };
}) {
  if (!filters) return null;
  const field = (name: string, label: string, options: { value: string; label: string }[], current: string | undefined, first: string) => (
    <label className="grid gap-1 text-xs font-bold text-muted-foreground">{label}
      <select name={name} defaultValue={current ?? ""} className={select}>
        <option value="">{first}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {has("genres") && field("genre", t.genres, filters.genres.map((g) => ({ value: g.name, label: g.name })), values.genre, w.all)}
      {has("status") && field("status", t.status, filters.statuses.map((s) => ({ value: s, label: statusWord(w, s) })), values.status, w.all)}
      {has("country") && filters.countries.length > 0 && field("country", w.origin, filters.countries.map((c) => ({ value: c, label: countryWord(w, c) })), values.country, w.all)}
      {has("kind") && field("kind", w.format, filters.kinds.map((k) => ({ value: k, label: kindWord(w, k) })), values.kind, w.all)}
      {has("sort") && field("sort", t.sort, filters.sorts.map((s) => ({ value: s, label: sortWord(w, s) })), values.sort, t.sortDefault)}
    </div>
  );
}
