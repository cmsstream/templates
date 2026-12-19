import Link from "@/components/link";
import { ArrowRight, Dices } from "lucide-react";
import { list, newIssues, pathOf, publishers, type Title } from "@/catalog";
import { Pic } from "@/components/cf/pic";
import { SeriesRow } from "@/components/cf/series-row";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { fmtDate, fmtNumber, issueNumber } from "@/lib/cf";
import { myWords } from "@/lib/words";

const pickOne = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

export async function loadHome(site: Site) {
  const [updated, issues, makers] = await Promise.all([
    list(site, { sort: "updated", perPage: 24 }).catch(() => null),
    newIssues(1, 16).catch(() => null),
    publishers().catch(() => null),
  ]);
  const items = updated?.items ?? [];
  const featured: Title | undefined = items.find((x) => x.banner && x.text) ?? items[0];
  const random = pickOne(items.filter((x) => x.id !== featured?.id));
  return { updated, issues, makers, featured, random };
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const t = wordsFor(site.language), w = myWords(site.language), lang = site.language;
  const { updated, issues, makers, featured, random } = data;
  if (!updated && !issues && !makers) {
    return (
      <div className="cf-panel cf-bubble cf-empty" role="status">
        <h1 dir="auto">{site.name}</h1><p>{t.noCatalog}</p><Link className="cf-btn" href="/">{t.retry}</Link>
      </div>
    );
  }
  const items = updated?.items ?? [];
  const rest = items.filter((x) => x.id !== featured?.id).slice(0, 8);

  return (
    <div className="cf-stack">
      <section className="cf-intro">
        <h1 dir="auto">{site.name}</h1>
        {site.description && <p className="cf-bubble" dir="auto">{site.description}</p>}
      </section>

      <div className="cf-page">
        {featured && (
          <section className="cf-panel cf-p-feature" aria-labelledby="cf-feature">
            <h2 id="cf-feature" className="cf-label">{w.featured}</h2>
            <div className="cf-feature-body">
              <Link href={pathOf(featured)} className="cf-feature-pic" tabIndex={-1} aria-label={featured.name}>
                <Pic src={featured.cover || featured.banner} alt="" ratio="3 / 4" width={300} height={400} eager />
              </Link>
              <div className="cf-feature-text">
                <p className="cf-feature-title"><Link href={pathOf(featured)} title={featured.name} dir="auto">{featured.name}</Link></p>
                <ul className="cf-meta">
                  {featured.maker && <li><Link href={`/publisher/${featured.maker.id}`} dir="auto">{featured.maker.name}</Link></li>}
                  {featured.count !== null && <li>{fmtNumber(lang, featured.count)} {w.issuesWord.toLowerCase()}</li>}
                  {featured.year && <li>{w.startYear} {featured.year}</li>}
                </ul>
                {featured.text && <p className="cf-bubble" dir="auto"><span className="cf-clamp-5" dir="auto">{featured.text}</span></p>}
                <Link href={pathOf(featured)} className="cf-btn cf-btn-primary">{t.details}<ArrowRight size={16} className="rtl:rotate-180" aria-hidden /></Link>
              </div>
            </div>
          </section>
        )}

        {issues && (
          <section className="cf-panel cf-p-latest" aria-labelledby="cf-latest">
            <h2 id="cf-latest" className="cf-label">{w.latestIssues}</h2>
            {issues.length === 0 ? <p className="cf-muted">{w.noIssues}</p> : (
              <ul className="cf-scroll-list" tabIndex={0} aria-label={w.latestIssues}>
                {issues.map((i) => (
                  <li key={i.id}>
                    <time dateTime={i.date}>{fmtDate(lang, i.date) || w.undated}</time>
                    <Link href={`/title/${i.series.id}/${i.id}`} title={i.series.name}>
                      <strong dir="auto">{i.series.name}</strong> {issueNumber(i.number)}{i.name ? ` · ${i.name}` : ""}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/issues" className="cf-more">{w.newIssues}<ArrowRight size={14} className="rtl:rotate-180" aria-hidden /></Link>
          </section>
        )}

        {makers && (
          <section className="cf-panel cf-p-pubs" aria-labelledby="cf-pubs">
            <h2 id="cf-pubs" className="cf-label">{w.publishers}</h2>
            <ul className="cf-chips">
              {makers.map((m) => <li key={m.id}><Link href={`/publisher/${m.id}`} dir="auto">{m.name}</Link></li>)}
            </ul>
            <Link href="/publishers" className="cf-more">{w.publishers}<ArrowRight size={14} className="rtl:rotate-180" aria-hidden /></Link>
          </section>
        )}

        {random && (
          <section className="cf-panel cf-p-random" aria-labelledby="cf-random">
            <h2 id="cf-random" className="cf-label"><Dices size={16} aria-hidden /> {w.randomPick}</h2>
            <Link href={pathOf(random)} className="cf-random-pic" tabIndex={-1} aria-label={random.name}>
              <Pic src={random.banner || random.cover} alt="" ratio="2 / 1" width={400} height={200} />
            </Link>
            <p className="cf-random-title"><Link href={pathOf(random)} title={random.name} dir="auto">{random.name}</Link></p>
            {random.maker && <p className="cf-muted" dir="auto">{random.maker.name}</p>}
          </section>
        )}
      </div>

      {rest.length > 0 && (
        <section aria-labelledby="cf-dir">
          <div className="cf-section-head">
            <h2 id="cf-dir" className="cf-label cf-label-big">{w.directory}</h2>
            <Link href="/directory" className="cf-more">{w.directory}<ArrowRight size={14} className="rtl:rotate-180" aria-hidden /></Link>
          </div>
          <ul className="cf-list cf-list-detailed">
            {rest.map((x) => <SeriesRow key={x.id} title={x} mode="detailed" w={w} language={lang} />)}
          </ul>
        </section>
      )}
    </div>
  );
}
