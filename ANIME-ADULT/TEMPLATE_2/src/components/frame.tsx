// The two-column page: the main column (about 70 percent) and the right sidebar with its widgets.
import { Suspense } from "react";
import { facets as loadFacets, list, pathOf } from "@/catalog";
import { context } from "@/lib/page";
import { scoreText } from "@/lib/format";
import { FIRST_YEAR, thisYear } from "@/lib/params";
import { genreHref, Poster, SearchBox } from "@/components/ui";

export function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="cb-cols">
      <div className="cb-main">{children}</div>
      <Suspense fallback={<SidebarSkeleton />}>
        <Sidebar />
      </Suspense>
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <aside className="cb-side" aria-hidden="true">
      <div className="cb-skel h-14" />
      <div className="cb-skel h-56" />
      <div className="cb-skel h-72" />
    </aside>
  );
}

/** Search box, genres in two columns, a numbered "top rated" list and the years archive. Each widget works alone. */
async function Sidebar() {
  const { site, t, w } = await context();
  const [genres, top] = await Promise.all([
    loadFacets(site).then((f) => f.genres).catch(() => []),
    list(site, { sort: "score", perPage: 8 }).then((p) => p.items.slice(0, 8)).catch(() => []),
  ]);
  const now = thisYear();
  const years = Array.from({ length: 12 }, (_, i) => now - i).filter((y) => y >= FIRST_YEAR);
  return (
    <aside className="cb-side">
      <section className="cb-widget" aria-labelledby="w-search">
        <h2 className="cb-h2" id="w-search">{t.search}</h2>
        <SearchBox label={t.search} placeholder={t.searchFor} />
      </section>
      {genres.length > 0 && (
        <section className="cb-widget" aria-labelledby="w-genres">
          <h2 className="cb-h2" id="w-genres">{t.genres}</h2>
          <ul className="cb-genre-list">
            {genres.map((g) => <li key={g.id}><a href={genreHref(g.id)} dir="auto">{g.name}</a></li>)}
          </ul>
        </section>
      )}
      {top.length > 0 && (
        <section className="cb-widget" aria-labelledby="w-top">
          <h2 className="cb-h2" id="w-top">{w.topRated}</h2>
          <ol className="cb-top">
            {top.map((title) => (
              <li key={title.id}>
                <a href={pathOf(title)} tabIndex={-1} aria-hidden="true"><Poster title={title} /></a>
                <div className="min-w-0">
                  <a className="cb-top-name" href={pathOf(title)} title={title.name} dir="auto">{title.name}</a>
                  {title.score != null && <small>{t.scoreWord} {scoreText(title.score)}</small>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section className="cb-widget" aria-labelledby="w-years">
        <h2 className="cb-h2" id="w-years">{w.years}<small><a href="/years">{t.showMore}</a></small></h2>
        <ul className="cb-years">
          {years.map((y) => <li key={y}><a href={`/year/${y}`}>{y}</a></li>)}
        </ul>
      </section>
    </aside>
  );
}
