import Link from "@/components/link";
import { CatalogDown, facets, list } from "@/catalog";
import type { Page, Query, Title } from "@/catalog";
import { AutoForm } from "@/components/auto-form";
import { CatalogDownNote } from "@/components/catalog-down";
import { Pager } from "@/components/pager";
import { TileGrid } from "@/components/tile-grid";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countryName, percent } from "@/lib/format";
import { href, toTile } from "@/lib/tiles";
import { myWords, type MyWords } from "@/lib/words";

export type SearchParams = { q?: string; kind?: string; genre?: string; year?: string; country?: string; score?: string; sort?: string; page?: string };

const sortWord = (m: MyWords): Record<string, string> => ({
  trending: m.sortTrending, popular: m.sortPopular, score: m.sortTopRated, newest: m.sortNewest, oldest: m.sortOldest, az: m.sortAz, votes: m.sortMostVoted,
});
const select = "min-h-11 w-full min-w-0 rounded-[calc(var(--kit-radius)*0.5)] border border-border bg-secondary px-3 text-sm text-foreground disabled:opacity-45";

export async function loadSearch(site: Site, sp: SearchParams) {
  const q = (sp.q ?? "").trim().slice(0, 100);
  const kind = sp.kind === "MOVIE" || sp.kind === "TV" ? sp.kind : "";
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));
  const filters = await facets(site).catch(() => null);
  if (!filters) return { filters, sp };

  const year = /^\d{4}$/.test(sp.year ?? "") ? Number(sp.year) : 0;
  const country = filters.countries.includes(sp.country ?? "") ? (sp.country as string) : "";
  const score = [50, 60, 70, 80].includes(Number(sp.score)) ? Number(sp.score) : 0;
  const filtered = !q && !!(sp.genre || year || country || score);
  const effectiveKind = filtered && !kind ? "MOVIE" : kind; // the other lists of TMDB give films only
  const genreList = effectiveKind === "TV" ? filters.tvGenres : filters.genres;
  const genre = genreList.some((g) => g.id === sp.genre) ? (sp.genre as string) : "";
  const requestedSort = filters.sorts.includes(sp.sort ?? "") ? (sp.sort as string) : "";
  const sort = requestedSort === "trending" && filtered ? "popular" : requestedSort || (filtered ? "popular" : "trending");

  const query: Query = q
    ? { q, kind: kind || undefined, page }
    : { kind: effectiveKind || undefined, genres: genre ? [genre] : undefined, year: year || undefined, country: country || undefined,
        minScore: score || undefined, sort: sort === "trending" && !filtered ? undefined : sort, page };
  let result: Page<Title> | null = null;
  let down = false;
  try {
    result = await list(site, query);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    down = true;
  }

  // "Explore titles related to": the genres of the results, as links that exist in the catalog.
  const related = new Map<string, { name: string; link: string; count: number }>();
  if (q && result) {
    for (const item of result.items) {
      const list = item.kind === "TV" ? filters.tvGenres : filters.genres;
      for (const name of item.genres) {
        const found = list.find((g) => g.name === name);
        if (!found) continue;
        const key = name;
        const old = related.get(key);
        related.set(key, old ? { ...old, count: old.count + 1 } : { name, count: 1, link: href("/search", { kind: item.kind, genre: found.id }) });
      }
    }
  }
  const explore = [...related.values()].sort((a, b) => b.count - a.count).slice(0, 8);

  return { filters, q, kind, year, country, score, filtered, genreList, genre, requestedSort, sort, result, down, explore };
}
export type SearchData = Awaited<ReturnType<typeof loadSearch>>;

export function SearchView({ site, data }: { site: Site; data: SearchData }) {
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  if (!data.filters) {
    return <div className="pt-[var(--hdr)]"><h1 className="sr-only">{t.search}</h1><CatalogDownNote language={site.language} to={href("/search", data.sp)} /></div>;
  }
  const { filters, q, kind, year, country, score, filtered, genreList, genre, requestedSort, sort, result, down, explore } = data;

  const years = Array.from({ length: new Date().getFullYear() + 1 - 1950 }, (_, i) => new Date().getFullYear() - i);
  const keep = { q, kind, genre, year: year || "", country, score: score || "", sort: requestedSort };
  const heading = q ? `${t.results} “${q}”` : filtered ? t.filters : t.search;
  const lock = !!q; // a text search ignores the other filters
  return (
    <div className="px-[var(--gutter)] pb-8 pt-[calc(var(--hdr)+1.25rem)]">
      <h1 className="text-[clamp(1.4rem,3vw,2rem)] font-bold [overflow-wrap:anywhere]" dir="auto">{heading}</h1>

      <AutoForm action="/search" label={t.filters} className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-[repeat(6,minmax(0,1fr))_auto]">
        {q && <input type="hidden" name="q" value={q} />}
        <label className="min-w-0"><span className="sr-only">{t.typeAll}</span>
          <select name="kind" defaultValue={kind} className={select}>
            <option value="">{m.allKinds}</option><option value="MOVIE">{m.films}</option><option value="TV">{m.series}</option>
          </select>
        </label>
        <label className="min-w-0"><span className="sr-only">{m.genre}</span>
          <select name="genre" defaultValue={genre} disabled={lock} className={select}>
            <option value="">{m.anyGenre}</option>{genreList.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </label>
        <label className="min-w-0"><span className="sr-only">{t.year}</span>
          <select name="year" defaultValue={year || ""} disabled={lock} className={select}>
            <option value="">{m.anyYear}</option>{years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
        <label className="min-w-0"><span className="sr-only">{m.country}</span>
          <select name="country" defaultValue={country} disabled={lock} className={select}>
            <option value="">{m.anyCountry}</option>{filters.countries.map((c) => <option key={c} value={c}>{countryName(c, site.language)}</option>)}
          </select>
        </label>
        <label className="min-w-0"><span className="sr-only">{m.minScore}</span>
          <select name="score" defaultValue={score || ""} disabled={lock} className={select}>
            <option value="">{m.anyScore}</option>{[50, 60, 70, 80].map((n) => <option key={n} value={n}>≥ {percent(n, site.language)}</option>)}
          </select>
        </label>
        <label className="min-w-0"><span className="sr-only">{t.sort}</span>
          <select name="sort" defaultValue={sort} disabled={lock} className={select}>
            {filters.sorts.filter((s) => !(filtered && s === "trending")).map((s) => <option key={s} value={s}>{sortWord(m)[s] ?? s}</option>)}
          </select>
        </label>
        <div className="flex items-center gap-2">
          <noscript><button className="kit-button">{m.apply}</button></noscript>
          <Link href="/search" className="inline-flex min-h-11 items-center px-2 text-sm text-muted-foreground underline hover:text-foreground">{t.reset}</Link>
        </div>
      </AutoForm>
      {lock && <p className="mt-2 text-sm text-muted-foreground">{m.textSearchNote}</p>}

      {down && <CatalogDownNote language={site.language} to={href("/search", keep)} />}
      {!!explore.length && (
        <p className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">{m.exploreRelated}</span>
          {explore.map((e) => (
            <Link key={e.link} href={e.link} className="inline-flex min-h-8 items-center rounded-full border border-border px-3 font-semibold hover:bg-secondary" dir="auto">{e.name}</Link>
          ))}
        </p>
      )}
      {result && !result.items.length && (
        <div role="status" className="mt-12 text-center">
          <p className="text-lg">{t.nothing}</p>
          <Link href="/search" className="kit-button mt-4">{t.reset}</Link>
        </div>
      )}
      {result && !!result.items.length && (
        <section className="mt-6" aria-label={heading}>
          {!q && !filtered && <h2 className="mb-3 text-lg font-bold">{t.popular}</h2>}
          <TileGrid items={result.items.map(toTile)} />
          <Pager language={site.language} page={result.page} hasNext={result.hasNext} to={(p) => href("/search", { ...keep, page: p > 1 ? p : "" })} />
        </section>
      )}
    </div>
  );
}
