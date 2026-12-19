import Link from "@/components/link";
import { ArrowRight } from "lucide-react";
import { list, newIssues, publishers, type Title } from "@/catalog";
import { Down } from "@/components/down";
import { Hero } from "@/components/hero";
import { PublisherMark } from "@/components/cover";
import { Shelf } from "@/components/shelf";
import { ShelfRow } from "@/components/shelf-row";
import { TitleCard } from "@/components/title-card";
import { toCard } from "@/components/card-data";
import { AdPlace } from "@/kit/ads";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { dateText } from "@/lib/format";
import { myWords } from "@/lib/words";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** The lists of the home page, asked together. null: the catalog answers nothing. */
export async function loadHome(site: Site) {
  const [updated, fresh, houses, issues] = await Promise.all([
    list(site, { sort: "updated", perPage: 24 }).catch(() => null),
    list(site, { sort: "newest", perPage: 24 }).catch(() => null),
    publishers(1).catch(() => null),
    newIssues(1, 8).catch(() => null),
  ]);
  // The spotlight needs the series of one publisher: asked after the first answers, and alone.
  const star = houses?.[0] ?? null;
  const starSeries = star ? await list(site, { maker: star.id, perPage: 5 }).catch(() => null) : null;
  if (!updated && !fresh && !houses && !issues) return null;
  return { updated, fresh, houses, issues, star, starSeries };
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  if (!data) return <><h1 className="sr-only" dir="auto">{site.name}</h1><Down message={t.noCatalog} retry={t.retry} href="/" /></>;
  const { updated, fresh, houses, issues, star, starSeries } = data;
  const logos = Object.fromEntries((houses ?? []).map((p) => [p.id, p.image]));
  const wall: Title[] = [...(updated?.items ?? []), ...(fresh?.items ?? [])];
  return (
    <>
      <Hero name={site.name} text={site.description} call={w.heroCall} covers={wall} />
      <Shelf title={w.shelfUpdated} href="/browse?sort=updated" seeAll={w.seeAll} items={updated?.items ?? []} logos={logos} first />
      <Shelf title={w.shelfNewSeries} href="/browse?sort=newest" seeAll={w.seeAll} items={fresh?.items ?? []} logos={logos} />

      {(star || issues?.length) && (
        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
          {star && (
            <section aria-labelledby="spot" className="gc-panel min-w-0 p-5 md:p-6">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{w.spotlight}</p>
              <div className="mt-3 flex items-center gap-4">
                <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-secondary"><PublisherMark name={star.name} logo={star.image} big /></span>
                <div className="min-w-0">
                  <h2 id="spot" className="truncate text-xl font-extrabold md:text-2xl" title={star.name} dir="auto">{star.name}</h2>
                  {star.text && <p className="line-clamp-2 text-sm text-muted-foreground" dir="auto">{star.text}</p>}
                </div>
              </div>
              {starSeries && starSeries.items.length > 0 && (
                <div className="mt-3"><ShelfRow label={star.name}>
                  {starSeries.items.map((s) => <TitleCard key={s.id} title={toCard(s)} logos={logos} />)}
                </ShelfRow></div>
              )}
              <Link href={`/publisher/${star.id}`} className="mt-2 inline-flex min-h-11 items-center gap-1 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">
                {w.seriesBy.replace("{name}", star.name)}<ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
              </Link>
            </section>
          )}
          {issues && issues.length > 0 && (
            <section aria-labelledby="just" className="gc-panel min-w-0 p-3 md:p-4">
              <h2 id="just" className="px-3 pb-2 pt-2 text-xl font-extrabold">{w.justReleased}</h2>
              <ul>
                {issues.map((i) => (
                  <li key={i.id}>
                    <Link href={`/title/${i.series.id}/${i.id}`} className="gc-row-item">
                      {i.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures
                        <img src={i.image} alt="" width={40} height={60} loading="lazy" className="h-[60px] w-10 rounded-md object-cover" />
                      ) : <span className="h-[60px] w-10 rounded-md bg-secondary" aria-hidden="true" />}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold" title={i.series.name} dir="auto">{i.series.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{w.issue} #{i.number}{i.name ? ` · ${i.name}` : ""}</span>
                      </span>
                      <span className="text-xs text-muted-foreground">{dateText(site.language, i.date)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <section aria-labelledby="letters" className="mt-12">
        <h2 id="letters" className="text-xl font-extrabold md:text-2xl">{w.letterIndex}</h2>
        <p className="text-sm text-muted-foreground">{w.letterHelp}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {LETTERS.map((l) => (
            <li key={l}><Link href={`/browse?sort=az&q=${l}`} className="gc-chip !min-w-11 justify-center">{l}</Link></li>
          ))}
        </ul>
      </section>
      <AdPlace label={t.ad} ads={site.ads} place="page" />
    </>
  );
}
