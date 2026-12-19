import type { Metadata } from "next";
import Link from "next/link";
import { CatalogDown, facets, list, pathOf, type Query, type Title } from "@/catalog";
import { Down } from "@/components/empty";
import { Pager } from "@/components/pager";
import { SearchForm } from "@/components/search-form";
import { Still } from "@/components/still";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countryName, line, minutesText } from "@/lib/format";
import { myWords } from "@/lib/words";

type Params = { q?: string; kind?: string; country?: string; decade?: string; genre?: string; sort?: string; page?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const { q } = await searchParams;
  const t = wordsFor((await getSite()).language);
  return { title: q ? `${t.results} ${q.slice(0, 60)}` : t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const site = await getSite();
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const q = (sp.q ?? "").trim().slice(0, 120);
  const kind = sp.kind === "TV" ? "TV" : sp.kind === "MOVIE" ? "MOVIE" : "";
  const decade = /^\d{4}$/.test(sp.decade ?? "") ? Number(sp.decade) : 0;
  const country = /^[A-Z]{2}$/.test(sp.country ?? "") ? (sp.country as string) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const filters = await facets(site).catch(() => null);
  const genreList = (kind === "TV" ? filters?.tvGenres : filters?.genres) ?? [];
  const genre = genreList.some((g) => g.id === sp.genre) ? (sp.genre as string) : "";
  const filtered = !!(country || decade || genre);
  const allowed = ["trending", "popular", "score", "newest", "oldest", "az", "votes"];
  const sort = allowed.includes(sp.sort ?? "") ? (sp.sort as string) : filtered ? "popular" : "trending";

  const query: Query = q
    ? { q, kind: kind || undefined, page }
    : { kind: kind || undefined, country: country || undefined, year: decade || undefined, yearTo: decade ? decade + 9 : undefined,
        genres: genre ? [genre] : undefined, sort, page };

  let items: Title[] = [];
  let hasNext = false;
  let down = false;
  try {
    const result = await list(site, query);
    items = result.items;
    hasNext = result.hasNext;
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    down = true;
  }

  const href = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ q, kind, country, decade: decade ? String(decade) : "", genre, sort: sp.sort ?? "", page: p > 1 ? String(p) : "" })) if (v) next.set(k, v);
    return `/search?${next}`;
  };
  const groups = [
    { key: "MOVIE", name: w.films, rows: items.filter((i) => i.kind === "MOVIE") },
    { key: "TV", name: w.series, rows: items.filter((i) => i.kind === "TV") },
  ].filter((g) => g.rows.length);

  return (
    <>
      <header className="mag-page-head">
        <p className="mag-small-caps">{t.search}</p>
        <h1 className="sr-only">{q ? `${t.searchResultsFor} ${q}` : t.search}</h1>
        <SearchForm state={{ q, kind, country, decade: decade ? String(decade) : "", genre, sort }} filters={filters}
          genres={genreList} language={site.language} t={t} w={w} />
      </header>
      {down ? <Down t={t} href={href(page)} /> : items.length === 0 ? (
        <div className="mag-empty" role="status">
          <p>{q ? t.nothing : w.noMatch}</p>
          <Link href="/search" className="mag-link mag-small-caps">{t.reset}</Link>
        </div>
      ) : (
        <div style={{ paddingTop: "1.5rem" }}>
          {groups.map((g) => (
            <section key={g.key} className="mag-section" style={{ paddingTop: "1.5rem" }}>
              <div className="mag-section-head"><h2 className="mag-display" dir="auto">{g.name}</h2></div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, borderTop: "var(--kit-border-width, 1px) solid var(--kit-border)" }}>
                {g.rows.map((r) => (
                  <li key={r.id}>
                    <Link href={pathOf(r)} className="mag-result" title={r.name}>
                      <Still title={r} ratio="16/9" sizes="9rem" />
                      <span className="mag-display mag-d3 mag-clamp2" dir="auto">{r.name}</span>
                      <span className="mag-small-caps mag-result-meta">
                        {line([r.year, r.country && countryName(r.country, site.language), minutesText(r.minutes, w)])}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <Pager page={page} hasNext={hasNext} t={t} w={w} href={href} />
        </div>
      )}
    </>
  );
}
