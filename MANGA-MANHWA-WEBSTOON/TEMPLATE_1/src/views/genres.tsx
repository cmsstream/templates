import { facets, list, type Page, type Title } from "@/catalog";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { Container, Down, Empty, gridClass, Pager, TabLink } from "@/components/parts";
import { ScrollTabs } from "@/components/scroll-tabs";
import { SeriesCard } from "@/components/series-card";
import { SortLinks } from "@/components/sort-links";
import { href } from "@/lib/ui";
import { myWords } from "@/lib/words";

export type GenresSearch = { genre?: string; sort?: string; page?: string };
const SORTS = ["popular", "favorites", "newest"];
const FIRST = ["Drama", "Fantasy", "Comedy", "Action", "Romance", "Slice of Life", "Mystery", "Sci-Fi", "Horror"];

export type GenresData = { tabs: string[]; genre: string; sorts: string[]; sort: string; page: number; result: Page<Title> | null };

/** null: the filters do not load (the catalog does not answer). */
export async function loadGenres(site: Site, q: GenresSearch): Promise<GenresData | null> {
  const filters = await facets(site).catch(() => null);
  if (!filters) return null;
  const names = filters.genres.map((g) => g.name);
  const tabs = [...FIRST.filter((g) => names.includes(g)), ...names.filter((g) => !FIRST.includes(g))];
  const genre = tabs.includes(q.genre ?? "") ? q.genre! : tabs[0];
  const sorts = SORTS.filter((s) => filters.sorts.includes(s));
  const sort = sorts.includes(q.sort ?? "") ? q.sort! : sorts[0];
  const page = Math.max(1, Math.min(200, Number(q.page) || 1));
  const result = await list(site, { genres: [genre], sort, page, perPage: 30 }).catch(() => null);
  return { tabs, genre, sorts, sort, page, result };
}

export function GenresView({ site, data }: { site: Site; data: GenresData | null }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  if (!data) return <Container className="py-8"><h1 className="mb-4 text-3xl font-black">{w.genreTabs}</h1><Down t={t} retry="/genres" /></Container>;
  const { tabs, genre, sorts, sort, page, result } = data;
  return (
    <Container className="py-6 md:py-8">
      <h1 className="mb-4 text-3xl font-black tracking-tight md:text-4xl">{w.genreTabs}</h1>
      <ScrollTabs label={w.genreTabs}>
        {tabs.map((g) => <TabLink key={g} href={href("/genres", { genre: g, sort })} on={g === genre}>{g}</TabLink>)}
      </ScrollTabs>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black">{genre}</h2>
        <SortLinks path="/genres" params={{ genre }} sorts={sorts} current={sort} w={w} />
      </div>
      <div className="mt-5">
        {!result ? <Down t={t} retry={href("/genres", { genre, sort, page })} />
          : !result.items.length ? <Empty text={t.nothing} action={{ href: "/genres", label: t.reset }} />
          : <ul className={gridClass}>{result.items.map((x, i) => <li key={x.id} className="min-w-0"><SeriesCard title={x} eager={i < 6} author /></li>)}</ul>}
      </div>
      {result && <Pager path="/genres" params={{ genre, sort }} page={page} hasNext={result.hasNext} t={t} w={w} />}
    </Container>
  );
}
