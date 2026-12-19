import Link from "@/components/link";
import { list, pathOf, type Page, type Title } from "@/catalog";
import { CoverWall } from "@/components/cover-wall";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

// Each section is asked alone: one that fails does not break the page.
const ask = (promise: Promise<Page<Title>>) => promise.then((p) => p.items).catch(() => null);

export type HomeData = { popular: Title[] | null; fresh: Title[] | null };

export async function loadHome(site: Site): Promise<HomeData> {
  const [popular, fresh] = await Promise.all([
    ask(list(site, { sort: "trending", perPage: 8 })),
    ask(list(site, { sort: "newest", perPage: 25 })),
  ]);
  return { popular, fresh };
}

export function HomeView({ site, data: { popular, fresh } }: { site: Site; data: HomeData }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  if (!popular && !fresh) {
    return (
      <div className="wrap py-10 text-center">
        <h1 className="text-xl font-bold" dir="auto">{site.name}</h1>
        <p className="mt-3 text-muted-foreground">{t.noCatalog}</p>
        <Link href="/" className="btn mt-4">{t.retry}</Link>
      </div>
    );
  }
  return (
    <div className="wrap space-y-7 py-4">
      <h1 className="sr-only" dir="auto">{site.name}</h1>
      {popular && popular.length > 0 && (
        <section aria-labelledby="popular" className="box p-3">
          <h2 id="popular" className="section-head">{w.popularNow}</h2>
          <CoverWall oneRow titles={popular.slice(0, 5)} language={site.language} path={pathOf} firstRow={5} />
        </section>
      )}
      <section aria-labelledby="fresh">
        <h2 id="fresh" className="section-head">
          {w.newUploads}
          <Link href="/search?q=sort%3Arecent" className="link-quiet ms-auto inline-flex min-h-8 items-center text-sm font-normal">{t.showMore}</Link>
        </h2>
        {fresh && fresh.length > 0 ? (
          <CoverWall titles={fresh} language={site.language} path={pathOf} />
        ) : (
          <p className="text-muted-foreground">{t.noCatalog}</p>
        )}
      </section>
    </div>
  );
}
