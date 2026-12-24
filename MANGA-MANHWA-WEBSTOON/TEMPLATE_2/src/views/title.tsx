// The title page: blurred banner, overlapping cover, big title, actions, facts; below, a side column and the tabs.
import Link from "@/components/link";
import { BookOpen, ExternalLink, Flag } from "lucide-react";
import { CatalogDown, details, pathOf, type Details } from "@/catalog";
import { ChapterList } from "@/components/chapter-list";
import { FavoriteButton } from "@/components/favorite-button";
import { CatalogNotice } from "@/components/notice";
import { TrackTitle } from "@/components/track-title";
import { authorsOf } from "@/components/title-views";
import { CountryTag, Cover, formats, StatusDot, Stats, TagLink } from "@/components/ui";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";
import { enumWord, fill, myWords } from "@/lib/words";

/** The title, or null (unknown), or "down" (the catalog does not answer). */
export async function loadTitle(site: Site, id: string): Promise<Details | null | "down"> {
  return details(site, id).catch((error) => (error instanceof CatalogDown ? ("down" as const) : Promise.reject(error)));
}
export type TitleData = Awaited<ReturnType<typeof loadTitle>>;

/** The catalog does not answer: the page keeps its frame and shows this. */
export function TitleDown({ site, href }: { site: Site; href: string }) {
  return <><h1 className="sr-only" dir="auto">{site.name}</h1><CatalogNotice t={wordsFor(site.language)} href={href} /></>;
}

/** title: not null and not "down". jsonLd: the structured data of the server page (the Worker writes it in the static build). */
export function TitleView({ site, title, tab: rawTab, order, jsonLd }: { site: Site; title: Details; tab?: string; order?: string; jsonLd?: string }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const f = formats(site.language);
  const tab = rawTab === "related" || rawTab === "recs" ? rawTab : "chapters";
  const newestFirst = order !== "asc";
  const base = `/title/${title.id}`;
  const authors = authorsOf(title);
  const alt = title.otherNames.find((n) => n && n !== title.name) ?? "";
  const first = title.units[0];
  const themes = title.tags.slice(0, 14);
  const volumes = title.facts.find((x) => x.key === "volumes");
  const otherFacts = title.facts.filter((x) => x.key !== "volumes");
  const tabs = [
    { key: "chapters", label: `${w.chapters} (${title.units.length})` },
    { key: "related", label: `${w.related} (${title.related.length})` },
    { key: "recs", label: `${w.recs} (${title.recommended.length})` },
  ];
  const side = (label: string, body: React.ReactNode) => (
    <div className="border-b border-border py-2 last:border-0"><dt className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground" dir="auto">{label}</dt><dd className="text-[13px]">{body}</dd></div>
  );

  return (
    <article className="-mx-3 -mt-4 sm:-mx-5">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <TrackTitle id={title.id} title={title.name} poster={title.cover} />
      <header className="relative isolate">
        <div className="relative h-[14rem] overflow-hidden sm:h-[16rem]" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- plain image */}
          {(title.banner || title.cover) && <img src={title.banner || title.cover} alt="" width={1400} height={400} className="h-full w-full scale-110 object-cover opacity-70 blur-md" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/60 to-black/30" />
        </div>
        <div className="relative -mt-[11rem] grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 px-3 sm:-mt-[13rem] sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-6 sm:px-5">
          <div className="sm:row-span-2"><Cover src={title.cover} alt={title.name} eager width={460} height={650} className="shadow-xl ring-1 ring-border" /></div>
          <div className="kit-on-media flex h-[11rem] min-w-0 flex-col justify-end gap-1 pb-1 sm:h-[13rem]">
            <div className="flex items-center gap-2"><CountryTag code={title.country} language={site.language} />{title.adult && <span className="dex-pill">18+</span>}</div>
            <h1 className="dex-clamp text-[1.6rem] font-extrabold leading-[1.05] [-webkit-line-clamp:3] sm:text-5xl" title={title.name} dir="auto">{title.name}</h1>
            {alt && <p className="dex-clamp text-sm opacity-85 [-webkit-line-clamp:1] sm:text-base" title={alt}>{alt}</p>}
            {!!authors.length && <p className="truncate text-xs font-semibold opacity-90 sm:text-sm">{authors.map((a) => a.name).join(", ")}</p>}
          </div>
          <div className="col-span-2 mt-3 flex min-w-0 flex-col gap-2.5 sm:col-span-1 sm:mt-2">
            <div className="flex flex-wrap items-center gap-2">
              <FavoriteButton id={title.id} title={title.name} poster={title.cover} />
              <ShareMenu t={shareWords(t)} title={title.name} className="dex-btn !min-h-10" />
              {first && <Link href={`${base}/${encodeURIComponent(first.id)}`} data-ad-click="episode" className="dex-btn !min-h-10" data-primary><BookOpen size={15} aria-hidden="true" />{w.startReading}</Link>}
              <Link href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`} className="dex-btn !min-h-10" title={t.report}><Flag size={14} aria-hidden="true" /><span className="hidden sm:inline">{t.report}</span></Link>
            </div>
            <div className="flex flex-wrap gap-1">
              {title.genres.map((g) => <TagLink key={g} name={g} kind="genres" strong />)}
              {themes.map((x) => <TagLink key={x} name={x} />)}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {title.year && <span>{title.year}</span>}
              <StatusDot status={title.status} w={w} />
              {title.kind && <span>{enumWord(w, title.kind)}</span>}
              {title.count ? <span>{fill(w.chaptersCount, title.count)}</span> : null}
              <Stats title={title} language={site.language} scoreLabel={t.scoreWord} usersLabel={t.users} />
            </div>
          </div>
        </div>
      </header>

      <div className="mt-5 flex flex-col gap-5 px-3 sm:px-5">
        {title.text && (
          <section aria-label={t.description} className="dex-card p-3">
            <p className="whitespace-pre-line text-[13px] leading-relaxed" dir="auto">{title.text}</p>
          </section>
        )}
        <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside aria-label={t.details} className="dex-card order-2 h-fit px-3 lg:order-1">
            <dl>
              {!!authors.length && side(w.authors, <ul className="flex flex-col gap-0.5">{authors.map((a) => <li key={a.id}>{a.name}<span className="text-muted-foreground"> · {a.role}</span></li>)}</ul>)}
              {!!title.genres.length && side(t.genres, <div className="flex flex-wrap gap-1">{title.genres.map((g) => <TagLink key={g} name={g} kind="genres" />)}</div>)}
              {!!title.tags.length && side(w.themes, <div className="flex flex-wrap gap-1">{title.tags.slice(0, 20).map((x) => <TagLink key={x} name={x} />)}</div>)}
              {title.kind && side(w.format, enumWord(w, title.kind))}
              {title.country && side(w.origLang, <span className="inline-flex items-center gap-2"><CountryTag code={title.country} language={site.language} />{f.country(title.country)}</span>)}
              {title.date && side(t.year, f.date(title.date))}
              {volumes && side(w.volumes, volumes.value)}
              {otherFacts.map((x) => <div key={x.key}>{side(x.key, x.value)}</div>)}
              {site.search?.api === "anilist" && title.catalog === "anilist" && side(w.links,
                <a className="inline-flex min-h-7 items-center gap-1.5 underline-offset-2 hover:underline" href={`https://anilist.co/manga/${title.catalogId}`} target="_blank" rel="noopener noreferrer">
                  {t.readOnAniList}<ExternalLink size={12} aria-hidden="true" /></a>)}
            </dl>
          </aside>
          <section className="order-1 min-w-0 lg:order-2" aria-label={w.chapters}>
            <nav className="mb-3 flex gap-1 overflow-x-auto border-b border-border [contain:paint]" aria-label={title.name}>
              {tabs.map((x) => (
                <Link key={x.key} href={`${base}?tab=${x.key}`} scroll={false} aria-current={tab === x.key ? "page" : undefined}
                  className="flex min-h-10 flex-none items-center border-b-2 border-transparent px-3 text-[13px] font-bold text-muted-foreground aria-[current=page]:border-[var(--brand)] aria-[current=page]:text-foreground">{x.label}</Link>
              ))}
            </nav>
            {tab === "chapters" && (title.units.length
              ? <ChapterList id={title.id} units={title.units} newestFirst={newestFirst} orderHrefs={{ asc: `${base}?tab=chapters&order=asc`, desc: `${base}?tab=chapters&order=desc` }} />
              : <p className="dex-card p-4 text-sm text-muted-foreground">{w.noChapters}</p>)}
            {tab === "related" && (title.related.length ? (
              <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-6">
                {title.related.map((r) => (
                  <li key={r.id} className="min-w-0"><Link href={pathOf(r)} className="block">
                    <Cover src={r.cover} /><span className="mt-1 block text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{enumWord(w, r.relation)}</span>
                    <span className="dex-clamp text-xs font-semibold [-webkit-line-clamp:2]" title={r.name} dir="auto">{r.name}</span></Link></li>
                ))}
              </ul>
            ) : <p className="dex-card p-4 text-sm text-muted-foreground">{w.noRelated}</p>)}
            {tab === "recs" && (title.recommended.length ? (
              <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-6">
                {title.recommended.map((r) => (
                  <li key={r.id} className="min-w-0"><Link href={pathOf(r)} className="block">
                    <Cover src={r.cover} /><span className="dex-clamp mt-1 text-xs font-semibold [-webkit-line-clamp:2]" title={r.name} dir="auto">{r.name}</span></Link></li>
                ))}
              </ul>
            ) : <p className="dex-card p-4 text-sm text-muted-foreground">{w.noRecs}</p>)}
          </section>
        </div>
      </div>
    </article>
  );
}
