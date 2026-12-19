import Link from "@/components/link";
import { facets, list, pathOf, type Page, type Title } from "@/catalog";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { Container, Down, SectionHead } from "@/components/parts";
import { HeroCarousel, type Slide } from "@/components/hero-carousel";
import { RankList } from "@/components/rank-list";
import { ScrollRow } from "@/components/scroll-row";
import { SeriesCard } from "@/components/series-card";
import { authorLine, flat, href } from "@/lib/ui";
import { myWords } from "@/lib/words";

const FIRST = ["Drama", "Fantasy", "Comedy", "Action", "Romance", "Slice of Life", "Mystery", "Sci-Fi", "Horror"];
const quiet = <T,>(job: Promise<T>) => job.catch(() => null);

export type HomeData = {
  chips: string[]; genre: string;
  trending: Page<Title> | null; popular: Page<Title> | null; newest: Page<Title> | null; updated: Page<Title> | null; inGenre: Page<Title> | null;
};

/** The lists of the home page. null: the catalog does not answer. */
export async function loadHome(site: Site, asked = ""): Promise<HomeData | null> {
  const filters = await quiet(facets(site));
  const names = filters?.genres.map((g) => g.name) ?? [];
  const chips = [...FIRST.filter((g) => names.includes(g)), ...names.filter((g) => !FIRST.includes(g))].slice(0, 8);
  const genre = chips.includes(asked) ? asked : chips[0] ?? "";
  const [trending, popular, newest, updated, inGenre] = await Promise.all([
    quiet(list(site, { sort: "trending", perPage: 12 })),
    quiet(list(site, { sort: "popular", perPage: 14 })),
    quiet(list(site, { sort: "newest", perPage: 14 })),
    quiet(list(site, { sort: "updated", perPage: 14 })),
    genre ? quiet(list(site, { sort: "popular", genres: [genre], perPage: 10 })) : Promise.resolve(null),
  ]);
  if (![trending, popular, newest, updated].some(Boolean)) return null;
  return { chips, genre, trending, popular, newest, updated, inGenre };
}

export function HomeView({ site, data }: { site: Site; data: HomeData | null }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  if (!data) return <Container className="py-10"><h1 className="sr-only" dir="auto">{site.name}</h1><Down t={t} retry="/" /></Container>;
  const { chips, genre, trending, popular, newest, updated, inGenre } = data;
  const slides: Slide[] = (trending?.items ?? []).filter((x) => x.banner || x.cover).slice(0, 6).map((x) => ({
    id: x.id, href: pathOf(x), name: x.name, genre: x.genres.slice(0, 2).join(" · "), author: authorLine(x), text: x.text.slice(0, 400),
    picture: x.banner || x.cover, color: x.color, panel: flat(x.color, 32),
  }));
  return (
    <Container className="py-6 md:py-8">
      <h1 className="sr-only" dir="auto">{site.name}</h1>
      <HeroCarousel slides={slides} readLabel={t.details} />

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
        <section aria-labelledby="h-trending">
          <SectionHead id="h-trending" title={w.trending} more={href("/daily", { sort: "popular" })} moreLabel={w.viewAll} />
          {trending ? <RankList items={trending.items.slice(0, 10)} label={w.trending} /> : null}
        </section>
        <section aria-labelledby="h-genre" id="by-genre">
          <SectionHead id="h-genre" title={w.byGenre} more={href("/genres", { genre })} moreLabel={w.viewAll} />
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={w.genreTabs}>
            {chips.map((g) => (
              <Link key={g} href={`${href("/", { genre: g })}#by-genre`} scroll={false} aria-current={g === genre ? "true" : undefined}
                className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-[var(--brand)] ${g === genre ? "border-foreground bg-foreground text-background" : "border-border hover:bg-secondary"}`}>
                {g}
              </Link>
            ))}
          </div>
          {inGenre?.items.length ? <RankList items={inGenre.items} label={genre} /> : <p className="py-8 text-muted-foreground">{t.nothing}</p>}
        </section>
      </div>

      <Row id="h-new" title={w.newReleases} more={href("/daily", { sort: "updated" })} label={w.viewAll} page={newest} />
      <Row id="h-updated" title={w.recentlyUpdated} more={href("/daily", { sort: "updated" })} label={w.viewAll} page={updated} />
      <Row id="h-popular" title={t.popular} more={href("/search", { sort: "popular" })} label={w.viewAll} page={popular} />
    </Container>
  );
}

function Row({ id, title, more, label, page }: { id: string; title: string; more: string; label: string; page: Page<Title> | null }) {
  if (!page?.items.length) return null;
  return (
    <section aria-labelledby={id} className="mt-12">
      <SectionHead id={id} title={title} more={more} moreLabel={label} />
      <ScrollRow>
        {page.items.map((x) => (
          <div key={x.id} className="w-[9.5rem] shrink-0 snap-start sm:w-44 md:w-[10.5rem]"><SeriesCard title={x} /></div>
        ))}
      </ScrollRow>
    </section>
  );
}
