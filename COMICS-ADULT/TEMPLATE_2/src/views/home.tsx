import { list, newIssues } from "@/catalog";
import { KeepReading } from "@/components/lib/keep-reading";
import { IssueCard, PosterCard } from "@/components/lib/poster";
import { Shelf } from "@/components/lib/shelf";
import { Down } from "@/components/lib/state";
import { Toolbar } from "@/components/lib/toolbar";
import type { Site } from "@/kit/cms";
import { formatDate } from "@/lib/format";
import { siteWords } from "@/lib/site-words";

/** A shelf with no data is left out, one failing shelf does not break the page. */
export async function loadHome(site: Site) {
  const [added, updated, issues] = await Promise.all([
    list(site, { sort: "newest", perPage: 18 }).catch(() => null),
    list(site, { sort: "updated", perPage: 18 }).catch(() => null),
    newIssues(1, 24).catch(() => null),
  ]);
  return { added, updated, issues };
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

/** Dashboard: shelves with horizontal rows. */
export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const { t, w, lang } = siteWords(site);
  const { added, updated, issues } = data;
  const down = !added && !updated && !issues;
  const arrows = { previous: t.previousSlide, next: t.nextSlide };
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={t.home} brand={site.name} />
      <div className="lb-page">
        <KeepReading w={w} />
        {down && <Down text={t.noCatalog} retry={t.retry} href="/" />}
        {added && added.items.length > 0 && (
          <Shelf title={w.recentlyAddedSeries} more={w.seeAll} moreHref="/series?sort=newest" {...arrows}>
            {added.items.map((title, i) => <li key={title.id} className="lb-shelf-item"><PosterCard title={title} w={w} eager={i < 6} /></li>)}
          </Shelf>
        )}
        {updated && updated.items.length > 0 && (
          <Shelf title={w.recentlyUpdatedSeries} more={w.seeAll} moreHref="/series" {...arrows}>
            {updated.items.map((title) => <li key={title.id} className="lb-shelf-item"><PosterCard title={title} w={w} /></li>)}
          </Shelf>
        )}
        {issues && issues.length > 0 && (
          <Shelf title={w.recentlyReleasedIssues} more={w.seeAll} moreHref="/issues" {...arrows}>
            {issues.map((unit) => (
              <li key={unit.id} className="lb-shelf-item">
                <IssueCard unit={unit} series={{ ...unit.series, catalog: "comicvine", catalogId: unit.series.id }} w={w} date={formatDate(unit.date, lang)} />
              </li>
            ))}
          </Shelf>
        )}
      </div>
    </>
  );
}
