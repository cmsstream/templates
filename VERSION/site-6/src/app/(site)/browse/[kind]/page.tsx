import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LayoutGrid, Rows3 } from "lucide-react";
import { CatalogDown, facets, list } from "@/catalog";
import type { Page, Title } from "@/catalog";
import { CatalogDownNote } from "@/components/catalog-down";
import { GenreSelect } from "@/components/genre-select";
import { Pager } from "@/components/pager";
import { Row } from "@/components/row";
import { TileGrid } from "@/components/tile-grid";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href, toTile } from "@/lib/tiles";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ kind: string }>; searchParams: Promise<{ genre?: string; view?: string; sort?: string; page?: string }> };
const KINDS = { films: "MOVIE", series: "TV" } as const;
const GRID_SORTS = ["popular", "score", "newest", "az"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  const m = myWords((await getSite()).language);
  return { title: kind === "series" ? m.series : m.films, alternates: { canonical: `/browse/${kind}` } };
}

const safe = (job: Promise<Page<Title>>) => job.catch((e) => (e instanceof CatalogDown ? null : Promise.reject(e)));

export default async function BrowsePage({ params, searchParams }: Props) {
  const { kind: slug } = await params;
  if (slug !== "films" && slug !== "series") notFound();
  const sp = await searchParams;
  const site = await getSite();
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  const kind = KINDS[slug];
  const filters = await facets(site).catch(() => null);
  const heading = slug === "series" ? m.series : m.films;
  if (!filters) return <div className="pt-[var(--hdr)]"><h1 className="sr-only" dir="auto">{heading}</h1><CatalogDownNote language={site.language} /></div>;

  const genres = slug === "series" ? filters.tvGenres : filters.genres;
  const genre = genres.find((g) => g.id === sp.genre);
  const grid = sp.view === "grid";
  const sort = GRID_SORTS.includes(sp.sort ?? "") ? (sp.sort as string) : "popular";
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));
  const base = `/browse/${slug}`;
  const g = genre ? [genre.id] : undefined;
  const sortWord: Record<string, string> = { popular: m.sortPopular, score: m.sortTopRated, newest: m.sortNewest, az: m.sortAz };

  let content: React.ReactNode;
  if (grid) {
    const result = await safe(list(site, { kind, genres: g, sort, page }));
    content = !result ? <CatalogDownNote language={site.language} /> : !result.items.length ? <p className="mt-10 text-center">{t.nothing}</p> : (
      <>
        <TileGrid items={result.items.map(toTile)} />
        <Pager language={site.language} page={result.page} hasNext={result.hasNext} to={(p) => href(base, { genre: genre?.id, view: "grid", sort, page: p > 1 ? p : "" })} />
      </>
    );
  } else {
    // Rows: the same lists as the home page, for this kind (and genre); without a genre, also two genre rows.
    const extra = genre ? [] : genres.slice(0, 2);
    const [popular, top, fresh, ...more] = await Promise.all([
      safe(list(site, { kind, genres: g, sort: "popular" })), safe(list(site, { kind, genres: g, sort: "score" })),
      safe(list(site, { kind, genres: g, sort: "newest" })), ...extra.map((x) => safe(list(site, { kind, genres: [x.id], sort: "popular" }))),
    ]);
    const rows = [
      { id: "popular", title: slug === "series" ? m.popularSeries : m.popularFilms, items: popular?.items },
      { id: "top", title: slug === "series" ? m.topRatedSeries : m.topRatedFilms, items: top?.items },
      { id: "new", title: slug === "series" ? m.newSeries : m.newFilms, items: fresh?.items },
      ...extra.map((x, i) => ({ id: `g${x.id}`, title: x.name, items: more[i]?.items })),
    ].filter((r) => r.items?.length);
    content = rows.length ? (
      <div className="-mx-0 flex flex-col gap-8">{rows.map((r) => <Row key={r.id} id={r.id} title={r.title} items={r.items!.map(toTile)} />)}</div>
    ) : <CatalogDownNote language={site.language} />;
  }

  const tab = "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold";
  return (
    <div className="pb-8 pt-[calc(var(--hdr)+1.25rem)]">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-[var(--gutter)]">
        <h1 className="text-[clamp(1.6rem,3.5vw,2.4rem)] font-bold" dir="auto">{heading}</h1>
        <GenreSelect base={base} genres={genres} value={genre?.id ?? ""} view={grid ? "grid" : "rows"} sort={grid ? sort : ""} />
        <div className="ms-auto flex items-center gap-1" role="group" aria-label={t.display}>
          <Link href={href(base, { genre: genre?.id })} aria-current={!grid ? "true" : undefined} title={m.viewRows}
            className={`${tab} gap-2 ${!grid ? "bg-foreground text-background" : "border border-border hover:bg-secondary"}`}><Rows3 className="size-4" aria-hidden="true" />{m.viewRows}</Link>
          <Link href={href(base, { genre: genre?.id, view: "grid" })} aria-current={grid ? "true" : undefined} title={m.viewGrid}
            className={`${tab} gap-2 ${grid ? "bg-foreground text-background" : "border border-border hover:bg-secondary"}`}><LayoutGrid className="size-4" aria-hidden="true" />{m.viewGrid}</Link>
        </div>
      </div>
      {grid && (
        <nav aria-label={t.sort} className="mt-3 flex gap-2 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none]">
          {GRID_SORTS.map((s) => (
            <Link key={s} href={href(base, { genre: genre?.id, view: "grid", sort: s })} aria-current={s === sort ? "true" : undefined}
              className={`${tab} shrink-0 whitespace-nowrap ${s === sort ? "bg-secondary ring-1 ring-foreground" : "text-muted-foreground hover:bg-secondary"}`}>{sortWord[s]}</Link>
          ))}
        </nav>
      )}
      <div className={`mt-5 ${grid ? "px-[var(--gutter)]" : ""}`}>{content}</div>
    </div>
  );
}
