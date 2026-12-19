import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { details, pathOf } from "@/catalog";
import { CoverWall } from "@/components/cover-wall";
import { SaveButton } from "@/components/save-button";
import { TrackTitle } from "@/components/track-title";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { authorsOf, countryName, dateText, numberText, part, searchHref, statusText } from "@/lib/format";
import { fill, myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-x-3 gap-y-1 py-1.5 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
      <dt className="pt-1 text-sm font-semibold text-muted-foreground" dir="auto">{label}</dt>
      <dd className="m-0"><ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">{children}</ul></dd>
    </div>
  );
}

export default async function TitlePage({ params }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const title = await details(site, (await params).id);
  if (!title) notFound();
  const language = site.language;
  // The second line of the title: the native name (or the first other name that is different).
  const native = title.otherNames.find((n) => n !== title.name && /[^\u0020-\u007E]/.test(n)) ?? title.otherNames.find((n) => n !== title.name) ?? "";
  const authors = authorsOf(title.people);
  const chaptersCount = title.units.length || title.count || 0;
  const first = title.units[0];
  const unitPath = (id: string) => `${pathOf(title)}/${encodeURIComponent(id)}`;
  const more = (title.recommended.length ? title.recommended : title.related).slice(0, 5);
  const status = statusText(title.status, w);
  const published = dateText(title.date, language);
  return (
    <div className="wrap py-4">
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      <TrackTitle id={title.id} title={title.name} poster={title.cover} path={pathOf(title)} />
      <article className="box grid gap-4 p-3 sm:p-4 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-48 md:max-w-none">
          <div className="cover !block pointer-events-none">
            {title.cover ? <img src={title.cover} alt={title.name} width={460} height={650} decoding="async" fetchPriority="high" /> : <span className="cover-blank" aria-hidden="true" />}
          </div>
        </div>
        <div className="min-w-0">
          <h1>
            <span className="block text-xl font-extrabold leading-snug [overflow-wrap:anywhere] sm:text-2xl" dir="auto">{title.name}</span>
            {native && <span className="mt-0.5 block text-sm font-normal text-muted-foreground [overflow-wrap:anywhere]">{native}</span>}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground tabular-nums">#{title.catalogId}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {first && <Link href={unitPath(first.id)} className="btn btn-main">{w.read}</Link>}
            <SaveButton id={title.id} title={title.name} poster={title.cover} />
            <Link href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`} className="link-quiet ms-auto inline-flex min-h-8 items-center text-sm underline underline-offset-2">{t.report}</Link>
          </div>
          <dl className="m-0 mt-4 border-t border-border pt-2">
            {(title.genres.length > 0 || title.tags.length > 0) && (
              <Row label={w.tags}>
                {title.genres.map((g) => <li key={`g-${g}`}><Link className="pill" href={searchHref(part("genre", g))}><span>{g}</span></Link></li>)}
                {title.tags.slice(0, 40).map((tag) => <li key={`t-${tag}`}><Link className="pill" href={searchHref(part("tag", tag))}><span>{tag}</span></Link></li>)}
              </Row>
            )}
            {authors.length > 0 && (
              <Row label={w.artists}>
                {authors.map((a) => <li key={`${a.id}-${a.role}`}><span className="pill"><span dir="auto">{a.name}</span>{a.role ? <span>{a.role}</span> : null}</span></li>)}
              </Row>
            )}
            {title.country && (
              <Row label={w.countryRow}>
                <li><Link className="pill" href={searchHref(`country:${title.country.toLowerCase()}`)}><span>{countryName(title.country, language)}</span><span>{title.country}</span></Link></li>
              </Row>
            )}
            {status && (
              <Row label={w.statusRow}>
                <li><Link className="pill" href={searchHref(`status:${title.status === "RELEASING" ? "ongoing" : title.status === "NOT_YET_RELEASED" ? "upcoming" : title.status.toLowerCase()}`)}><span>{status}</span></Link></li>
              </Row>
            )}
            {chaptersCount > 0 && <Row label={w.chapters}><li><span className="pill"><span>{numberText(chaptersCount, language)}</span></span></li></Row>}
            {published && (
              <Row label={w.published}>
                <li>{title.year ? <Link className="pill" href={searchHref(`year:${title.year}`)}><span>{published}</span></Link> : <span className="pill"><span>{published}</span></span>}</li>
              </Row>
            )}
          </dl>
        </div>
      </article>

      {title.units.length > 0 && (
        <section className="mt-6" aria-labelledby="chapters">
          <h2 id="chapters" className="section-head">{w.chapters} <span className="font-normal text-muted-foreground">{numberText(title.units.length, language)}</span></h2>
          <ul className="tiles">
            {title.units.map((u) => (
              <li key={u.id} className="min-w-0">
                <Link href={unitPath(u.id)} className="tile" data-ad-click="episode" title={u.name || fill(w.chapterN, { n: u.number })} aria-label={fill(w.chapterN, { n: u.number })}>{u.number}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {more.length > 0 && (
        <section className="mt-7" aria-labelledby="more">
          <h2 id="more" className="section-head">{w.moreLikeThis}</h2>
          <CoverWall oneRow titles={more} language={language} path={pathOf} />
        </section>
      )}
    </div>
  );
}
