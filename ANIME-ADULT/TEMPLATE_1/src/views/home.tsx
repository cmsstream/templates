import Link from "@/components/link";
import { facets as getFacets, list, type Title } from "@/catalog";
import { HomeRow } from "@/components/home-row";
import type { Site } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import { hrefOf } from "@/lib/params";

const SORTS = ["trending", "newest", "popular", "score", "updated"];

/** The data of the home page. Each list is asked alone: one that fails does not break the page. */
export async function loadHome(site: Site) {
  const ask = (sort: string) => list(site, { sort, perPage: 20 }).then((p) => p.items).catch(() => null);
  const [facets, ...lists] = await Promise.all([getFacets(site).catch(() => null), ...SORTS.map(ask)]);
  return { facets, lists };
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const labels = labelsFor(site);
  const { t, w } = labels;
  const { facets, lists } = data;
  const rows: { sort: string; heading: string }[] = [
    { sort: "trending", heading: w.rowTrending }, { sort: "newest", heading: w.rowNewest }, { sort: "popular", heading: w.rowPopular },
    { sort: "score", heading: w.rowTop }, { sort: "updated", heading: w.rowUpdated },
  ];
  const loaded = lists.filter((l): l is Title[] => l !== null && l.length > 0);
  return (
    <div className="mx-auto flex max-w-[110rem] flex-col gap-12 md:gap-16">
      <h1 className="sr-only" dir="auto">{site.name}</h1>
      {facets && facets.genres.length > 0 && (
        <nav aria-label={w.genresPanel}>
          <ul className="no-bar flex gap-2 overflow-x-auto [contain:paint] md:flex-wrap">
            {facets.genres.slice(0, 16).map((g) => (
              <li key={g.id} className="shrink-0">
                <Link href={hrefOf("/browse", {}, { genres: [g.id] })} className="inline-flex min-h-11 items-center rounded-full border bg-card px-4 text-sm font-semibold hover:bg-secondary" dir="auto">{g.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {loaded.length === 0 && (
        <div role="alert" className="grid place-items-center gap-3 rounded-2xl border p-10 text-center">
          <p className="text-lg">{t.noCatalog}</p>
          <Link href="/" className="kit-button">{t.retry}</Link>
        </div>
      )}
      {rows.map((row, i) => (
        <HomeRow key={row.sort} id={`row-${row.sort}`} heading={row.heading} href={hrefOf("/browse", {}, { sort: row.sort })}
          titles={lists[i] ?? []} labels={labels} large={i === 0} />
      ))}
    </div>
  );
}
