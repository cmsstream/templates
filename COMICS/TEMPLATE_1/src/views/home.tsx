import { ArrowRight, BookOpen } from "lucide-react";
import Link from "@/components/link";
import { characters, list, pathOf, publishers } from "@/catalog";
import { CharacterCard, Empty, IssueCard, PublisherTile, SectionHead } from "@/components/cards";
import { Cover } from "@/components/cover";
import { Shelf } from "@/components/shelf";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { dateText, numberText } from "@/lib/format";
import { visibleIssues } from "@/lib/issues";
import { fill, myWords } from "@/lib/words";

export async function loadHome(site: Site) {
  const [issues, series, heroes, pubs] = await Promise.all([
    visibleIssues(site, 1, 24).catch(() => null),
    list(site, { sort: "updated", perPage: 5 }).catch(() => null),
    characters("", 1, 14).catch(() => null),
    publishers(1).catch(() => null),
  ]);
  return { issues, series, heroes, pubs };
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const t = wordsFor(site.language), w = myWords(site.language), language = site.language;
  const { issues, series, heroes, pubs } = data;

  if (!issues && !series && !heroes && !pubs) {
    return (
      <div className="cx-wrap cx-section">
        <h1 className="cx-head" dir="auto">{site.name}</h1>
        <div className="mt-6"><Empty text={t.noCatalog} link="/" label={t.retry} /></div>
      </div>
    );
  }

  const lead = issues?.[0];
  const seriesList = series?.items ?? [];
  const next = (issues ?? []).slice(1, 4);

  return (
    <>
      <section className="cx-hero cx-dark cx-cut-b" aria-labelledby="home-title">
        <div className="cx-wrap cx-hero-grid">
          <div className="cx-hero-text">
            <span className="cx-kicker justify-self-start self-start"><span>{lead ? w.justReleased : w.featuredSeries}</span></span>
            <h1 id="home-title" className="cx-display">
              {lead ? lead.series.name : seriesList[0]?.name ?? site.name}
              {lead?.number && <em>{fill(w.issueNo, { n: lead.number })}</em>}
            </h1>
            <p className="cx-muted m-0 max-w-xl cx-clamp-3">
              {lead ? [lead.name, dateText(lead.date, language, true)].filter(Boolean).join(" · ") : seriesList[0]?.text}
            </p>
            <div className="flex flex-wrap gap-3">
              {lead ? (
                <>
                  <Link href={`/title/${lead.series.id}/${lead.id}?read=1`} className="cx-btn"><BookOpen size={18} aria-hidden="true" />{w.readNow}</Link>
                  <Link href={`/title/${lead.series.id}/${lead.id}`} className="cx-btn cx-btn-ghost">{t.details}</Link>
                </>
              ) : seriesList[0] ? <Link href={pathOf(seriesList[0])} className="cx-btn">{t.details}</Link> : null}
            </div>
            {next.length > 0 && (
              <div className="cx-hero-next" aria-label={w.newComics}>
                {next.map((i) => (
                  <Link key={i.id} href={`/title/${i.series.id}/${i.id}`} title={`${i.series.name} #${i.number}`}>
                    <Cover src={i.image} alt={`${i.series.name} #${i.number}`} width={110} height={165} />
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="cx-hero-art" aria-hidden={lead ? undefined : true}>
            {(lead?.image || seriesList[0]?.cover) && <img className="cx-bg" src={lead?.image || seriesList[0].cover} alt="" width={400} height={600} />}
            {(lead?.image || seriesList[0]?.cover) && (
              <div className="cx-hero-cover">
                <img src={lead?.image || seriesList[0].cover} alt={lead ? `${lead.series.name} #${lead.number}` : seriesList[0].name} width={400} height={600} />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="cx-wrap cx-section" aria-labelledby="new-week">
        <div className="cx-sechead">
          <h2 id="new-week" className="cx-head">{w.newComics}</h2>
          <Link href="/comics" className="cx-more">{w.seeAll}<ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" /></Link>
        </div>
        {issues?.length ? (
          <Shelf prev={t.previousSlide} next={t.nextSlide} label={w.newComics}>
            {issues.map((i) => <li key={i.id}><IssueCard issue={i} language={language} w={w} /></li>)}
          </Shelf>
        ) : <Empty text={issues ? t.nothing : t.noCatalog} link="/" label={t.retry} />}
      </section>

      {heroes && heroes.length > 0 && (
        <section className="cx-dark cx-cut-tb cx-section" aria-labelledby="home-chars">
          <div className="cx-wrap">
            <div className="cx-sechead">
              <h2 id="home-chars" className="cx-head">{t.characters}</h2>
              <Link href="/characters" className="cx-more">{w.seeAll}<ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" /></Link>
            </div>
            <Shelf prev={t.previousSlide} next={t.nextSlide} label={t.characters} wide>
              {heroes.map((c) => <li key={c.id}><CharacterCard c={c} w={w} language={language} /></li>)}
            </Shelf>
          </div>
        </section>
      )}

      {seriesList.length > 0 && (
        <section className="cx-wrap cx-section">
          <SectionHead title={w.featuredSeries} href="/series" more={w.allSeries} />
          <div className="cx-mosaic">
            {seriesList.map((s, i) => (
              <Link key={s.id} href={pathOf(s)} className={`cx-tile kit-on-media ${i === 0 ? "is-big" : ""}`} title={s.name}>
                <Cover src={i === 0 ? s.banner || s.cover : s.cover} alt="" ratio={i === 0 ? "16 / 10" : "3 / 4"} width={i === 0 ? 640 : 300} height={i === 0 ? 400 : 400} eager={i === 0} />
                <span className="cx-tile-text">
                  <b className="cx-clamp-2" dir="auto">{s.name}</b>
                  <small>{[s.maker?.name, s.year, s.count ? fill(w.issueCount, { n: numberText(s.count, language) }) : ""].filter(Boolean).join(" · ")}</small>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {pubs && pubs.length > 0 && (
        <section className="cx-wrap cx-section" aria-labelledby="home-pubs">
          <div className="cx-sechead">
            <h2 id="home-pubs" className="cx-head">{w.publishers}</h2>
            <Link href="/publishers" className="cx-more">{w.seeAll}<ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" /></Link>
          </div>
          <Shelf prev={t.previousSlide} next={t.nextSlide} label={w.publishers}>
            {pubs.slice(0, 16).map((p) => <li key={p.id}><PublisherTile p={p} /></li>)}
          </Shelf>
        </section>
      )}
    </>
  );
}
