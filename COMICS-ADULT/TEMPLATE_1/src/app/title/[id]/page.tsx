import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Flag, StepBack, StepForward } from "lucide-react";
import { CatalogDown, details, pathOf, type Details } from "@/catalog";
import { Pic } from "@/components/cf/pic";
import { SaveButton } from "@/components/cf/save-button";
import { SeriesRow } from "@/components/cf/series-row";
import { Track } from "@/components/cf/track";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { fmtDate, fmtNumber, href, issueNumber } from "@/lib/cf";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ archive?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params, searchParams }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language), lang = site.language;
  const { id } = await params;
  const pictures = (await searchParams).archive === "pictures";
  let title: Details | null;
  try {
    title = await details(site, id);
  } catch (e) {
    if (!(e instanceof CatalogDown)) throw e;
    return (
      <div className="cf-panel cf-bubble cf-empty" role="status"><h1>{w.seriesWord}</h1><p>{t.noCatalog}</p>
        <Link className="cf-btn" href={`/title/${id}`}>{t.retry}</Link></div>
    );
  }
  if (!title) notFound();

  const units = title.units;
  const first = units[0], last = units[units.length - 1];
  const byYear = new Map<string, typeof units>();
  for (const u of [...units].reverse()) {
    const y = u.date.slice(0, 4) || w.undated;
    byYear.set(y, [...(byYear.get(y) ?? []), u]);
  }
  const years = [...byYear.entries()].map(([y, list]) => [y, [...list].reverse()] as const);
  const credits = title.people.filter((p) => p.role !== "character");
  const facts: [string, string][] = [
    ...(title.maker ? [[w.publisher, title.maker.name] as [string, string]] : []),
    ...(title.count !== null ? [[w.issuesWord, fmtNumber(lang, title.count)] as [string, string]] : []),
    ...(title.year ? [[w.startYear, String(title.year)] as [string, string]] : []),
    ...(title.date ? [[w.lastUpdate, fmtDate(lang, title.date)] as [string, string]] : []),
  ];
  const to = pathOf(title);

  return (
    <div className="cf-stack">
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${to}`) }} />
      <Track id={title.id} title={title.name} poster={title.cover} path={to} />

      <section className="cf-panel cf-hero" aria-labelledby="cf-title">
        <div className="cf-hero-pic cf-panel">
          <Pic src={title.cover || title.banner} alt={title.name} ratio="3 / 4" width={300} height={400} eager />
        </div>
        <div className="cf-hero-main">
          <p className="cf-label">{w.seriesWord}{title.maker ? <> · <Link href={`/publisher/${title.maker.id}`} dir="auto">{title.maker.name}</Link></> : null}</p>
          <h1 id="cf-title" dir="auto">{title.name}</h1>
          {title.otherNames.length > 0 && <p className="cf-muted cf-clamp-2" dir="auto">{title.otherNames.join(" · ")}</p>}
          <div className="cf-actions">
            {first && <Link href={`${to}/${first.id}`} className="cf-btn cf-btn-primary"><StepBack size={18} className="rtl:rotate-180" aria-hidden />{w.firstIssue}</Link>}
            {last && last.id !== first?.id && <Link href={`${to}/${last.id}`} className="cf-btn">{w.newestIssue}<StepForward size={18} className="rtl:rotate-180" aria-hidden /></Link>}
            <SaveButton id={title.id} title={title.name} poster={title.cover} />
            <Link href={`/report?title=${title.catalogId}&catalog=${title.catalog}`} className="cf-btn cf-btn-quiet"><Flag size={16} aria-hidden />{t.report}</Link>
          </div>
          {title.text ? <p className="cf-bubble" dir="auto">{title.text}</p> : null}
        </div>
        {facts.length > 0 && (
          <aside className="cf-facts" aria-label={w.facts}>
            <h2 className="cf-label">{w.facts}</h2>
            <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </aside>
        )}
      </section>

      <section className="cf-panel" aria-labelledby="cf-archive">
        <div className="cf-section-head">
          <h2 id="cf-archive" className="cf-label cf-label-big">{w.archive}</h2>
          {units.length > 0 && (
            <nav className="cf-views" aria-label={w.view}>
              <Link href={href(to, {})} aria-current={!pictures ? "true" : undefined}>{w.archiveList}</Link>
              <Link href={href(to, { archive: "pictures" })} aria-current={pictures ? "true" : undefined}>{w.archivePictures}</Link>
            </nav>
          )}
        </div>
        {units.length === 0 ? <p className="cf-bubble cf-empty">{w.noIssues}</p> : (
          <div className="cf-archive">
            {years.map(([year, list], yi) => (
              <details key={year} open={yi === 0} className="cf-year">
                <summary><span>{year}</span><span className="cf-muted">{list.length}</span></summary>
                {pictures ? (
                  <ul className="cf-thumbs">
                    {list.map((u) => (
                      <li key={u.id}>
                        <Link href={`${to}/${u.id}`} title={u.name || issueNumber(u.number)}>
                          <Pic src={u.image} alt="" ratio="3 / 4" width={120} height={160} />
                          <span>{issueNumber(u.number) || w.issueWord}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ol className="cf-issues">
                    {list.map((u) => (
                      <li key={u.id}>
                        <Link href={`${to}/${u.id}`}>
                          <span className="cf-num">{issueNumber(u.number) || w.issueWord}</span>
                          <span className="cf-clamp-1" title={u.name} dir="auto">{u.name}</span>
                          <time dateTime={u.date} className="cf-muted">{fmtDate(lang, u.date)}</time>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </details>
            ))}
          </div>
        )}
      </section>

      {credits.length > 0 && (
        <section className="cf-panel" aria-labelledby="cf-credits">
          <h2 id="cf-credits" className="cf-label cf-label-big">{w.credits}</h2>
          <ul className="cf-credits">
            {credits.map((p) => <li key={`${p.id}-${p.role}`}><strong dir="auto">{p.name}</strong><span className="cf-muted">{p.role}</span></li>)}
          </ul>
        </section>
      )}

      {title.recommended.length > 0 && (
        <section aria-labelledby="cf-more">
          <div className="cf-section-head">
            <h2 id="cf-more" className="cf-label cf-label-big">{w.morePublisher}</h2>
            {title.maker && <Link href={`/publisher/${title.maker.id}`} className="cf-more">{title.maker.name}<ArrowRight size={14} className="rtl:rotate-180" aria-hidden /></Link>}
          </div>
          <ul className="cf-list cf-list-banners">
            {title.recommended.slice(0, 8).map((r) => <SeriesRow key={r.id} title={r} mode="banners" w={w} language={lang} />)}
          </ul>
        </section>
      )}
    </div>
  );
}
