import { list, type Title } from "@/catalog";
import { Hero, type Slide } from "@/components/hero";
import { CatalogNotice, SectionHead } from "@/components/notice";
import { ScrollRow } from "@/components/scroll-row";
import { authorsOf, CoverCard, UpdateRow } from "@/components/title-views";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

const slideOf = (t: Title): Slide => ({
  id: t.id, name: t.name, cover: t.cover, banner: t.banner, text: t.text, tags: [...t.genres.slice(0, 2), ...t.tags.slice(0, 3)],
  author: authorsOf(t)[0]?.name ?? "", country: t.country, score: t.score, popularity: t.popularity, year: t.year,
});

export async function loadHome(site: Site) {
  // Each list is asked alone: one missing list must not break the page.
  const [hero, updated, added, popular] = await Promise.all([
    list(site, { sort: "trending", perPage: 10 }).catch(() => null),
    list(site, { sort: "updated", perPage: 24 }).catch(() => null),
    list(site, { sort: "newest", perPage: 18 }).catch(() => null),
    list(site, { sort: "popular", perPage: 18 }).catch(() => null),
  ]);
  return { hero, updated, added, popular };
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const { hero, updated, added, popular } = data;
  const slides = (hero?.items ?? []).filter((x) => x.cover).slice(0, 8).map(slideOf);
  const rows = updated?.items ?? [];
  const chunks = [rows.slice(0, 8), rows.slice(8, 16), rows.slice(16, 24)];
  const nothing = !hero && !updated && !added && !popular;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only" dir="auto">{site.name}</h1>
      {nothing && <CatalogNotice t={t} href="/" />}
      {!!slides.length && (
        <section>
          <SectionHead title={w.popularNew} />
          <Hero slides={slides} title={w.popularNew} />
        </section>
      )}
      {!!rows.length && (
        <section>
          <SectionHead title={w.latestUpdates} href="/latest" more={w.seeAll} />
          <div className="grid gap-x-4 md:grid-cols-2 xl:grid-cols-3">
            {chunks.map((chunk, i) => (
              <ul key={i} className={`dex-card flex flex-col gap-0.5 p-1 ${i === 1 ? "hidden md:flex" : ""} ${i === 2 ? "hidden xl:flex" : ""}`}>
                {chunk.map((item) => <UpdateRow key={item.id} item={item} language={site.language} w={w} />)}
              </ul>
            ))}
          </div>
        </section>
      )}
      {!!added?.items.length && (
        <section>
          <SectionHead title={w.recentlyAdded} href="/new" more={w.seeAll} />
          <ScrollRow label={w.recentlyAdded}>{added.items.map((item) => <CoverCard key={item.id} item={item} language={site.language} w={w} />)}</ScrollRow>
        </section>
      )}
      {!!popular?.items.length && (
        <section>
          <SectionHead title={w.popularTitles} href="/search?sort=popular" more={w.seeAll} />
          <ScrollRow label={w.popularTitles}>{popular.items.map((item) => <CoverCard key={item.id} item={item} language={site.language} w={w} />)}</ScrollRow>
        </section>
      )}
    </div>
  );
}
