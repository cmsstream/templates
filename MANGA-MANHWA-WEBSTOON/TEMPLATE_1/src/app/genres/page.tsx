import type { Metadata } from "next";
import { facets, list } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { Container, Down, Empty, gridClass, Pager, TabLink } from "@/components/parts";
import { ScrollTabs } from "@/components/scroll-tabs";
import { SeriesCard } from "@/components/series-card";
import { SortLinks } from "@/components/sort-links";
import { href } from "@/lib/ui";
import { myWords } from "@/lib/words";

type Search = { genre?: string; sort?: string; page?: string };
const SORTS = ["popular", "favorites", "newest"];
const FIRST = ["Drama", "Fantasy", "Comedy", "Action", "Romance", "Slice of Life", "Mystery", "Sci-Fi", "Horror"];

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).genreTabs };
}

export default async function Genres({ searchParams }: { searchParams: Promise<Search> }) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language);
  const q = await searchParams;
  const filters = await facets(site).catch(() => null);
  if (!filters) return <Container className="py-8"><h1 className="mb-4 text-3xl font-black">{w.genreTabs}</h1><Down t={t} retry="/genres" /></Container>;
  const names = filters.genres.map((g) => g.name);
  const tabs = [...FIRST.filter((g) => names.includes(g)), ...names.filter((g) => !FIRST.includes(g))];
  const genre = tabs.includes(q.genre ?? "") ? q.genre! : tabs[0];
  const sorts = SORTS.filter((s) => filters.sorts.includes(s));
  const sort = sorts.includes(q.sort ?? "") ? q.sort! : sorts[0];
  const page = Math.max(1, Math.min(200, Number(q.page) || 1));
  const result = await list(site, { genres: [genre], sort, page, perPage: 30 }).catch(() => null);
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
