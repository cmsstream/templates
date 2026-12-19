import { details, facets, list } from "@/catalog";
import type { Title } from "@/catalog";
import { Billboard } from "@/components/billboard";
import { CatalogDownNote } from "@/components/catalog-down";
import { ContinueRow } from "@/components/continue-row";
import { Row } from "@/components/row";
import type { Site } from "@/kit/cms";
import { toTile } from "@/lib/tiles";
import { myWords } from "@/lib/words";

const safe = <T,>(job: Promise<T>) => job.catch(() => null);

/** The data of the home page: the server build asks it on the server, the static build in the browser. */
export async function loadHome(site: Site) {
  const [trending, films, series, rated, fresh, filters] = await Promise.all([
    safe(list(site, { sort: "trending" })),
    safe(list(site, { kind: "MOVIE", sort: "popular" })),
    safe(list(site, { kind: "TV", sort: "popular" })),
    safe(list(site, { kind: "MOVIE", sort: "score" })),
    safe(list(site, { kind: "TV", sort: "newest" })),
    safe(facets(site)),
  ]);
  const hero: Title | undefined = trending?.items.find((t) => t.banner);
  // The logo and the maturity mark exist only in the details of the title.
  const full = hero ? await safe(details(site, hero.id)) : null;
  const genre = filters?.genres.find((g) => g.name) ?? null;
  const byGenre = genre ? await safe(list(site, { kind: "MOVIE", genres: [genre.id], sort: "popular" })) : null;
  return { trending, films, series, rated, fresh, hero, full, genre, byGenre };
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const { trending, films, series, rated, fresh, hero, full, genre, byGenre } = data;
  const m = myWords(site.language);
  const rows = [
    { id: "popular-films", title: m.popularFilms, items: films?.items, href: "/browse/films" },
    { id: "popular-series", title: m.popularSeries, items: series?.items, href: "/browse/series" },
    { id: "top-rated", title: m.topRatedFilms, items: rated?.items, href: "/browse/films?view=grid&sort=score" },
    { id: "new-series", title: m.newSeries, items: fresh?.items, href: "/new?tab=newest&kind=TV" },
  ];
  if (!trending && !films && !series && !rated && !fresh) {
    return (
      <div className="pt-[var(--hdr)]">
        <h1 className="sr-only" dir="auto">{site.name}</h1>
        <CatalogDownNote language={site.language} />
      </div>
    );
  }
  return (
    <>
      {hero ? <Billboard title={full ?? hero} language={site.language} /> : <h1 className="sr-only" dir="auto">{site.name}</h1>}
      <div className={`relative z-10 flex flex-col gap-[clamp(1.25rem,3vw,2.5rem)] pb-8 ${hero ? "-mt-[clamp(5rem,12vw,10rem)]" : "pt-[calc(var(--hdr)+1rem)]"}`}>
        <ContinueRow />
        {trending && <Row id="top10" title={m.top10} items={trending.items.slice(0, 10).map(toTile)} variant="top" />}
        {trending && <Row id="trending" title={m.trendingNow} items={trending.items.map(toTile)} href="/new" />}
        {rows.map((r) => r.items && <Row key={r.id} id={r.id} title={r.title} items={r.items.map(toTile)} href={r.href} />)}
        {genre && byGenre && (
          <Row id={`genre-${genre.id}`} title={genre.name} items={byGenre.items.map(toTile)} href={`/browse/films?genre=${genre.id}`} />
        )}
      </div>
    </>
  );
}
