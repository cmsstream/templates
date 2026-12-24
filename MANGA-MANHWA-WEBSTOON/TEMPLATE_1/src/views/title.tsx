import Link from "@/components/link";
import { CatalogDown, details, pathOf, type Details, type Title } from "@/catalog";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";
import { Container, Down, Empty, Pager, SectionHead } from "@/components/parts";
import { FavoriteButton } from "@/components/favorite-button";
import { HistoryTracker } from "@/components/history-tracker";
import { ResumeButton } from "@/components/resume-button";
import { ScrollRow } from "@/components/scroll-row";
import { SeriesCard } from "@/components/series-card";
import { authorLine, countryWord, dateText, href, kindWord, sortUnits, statusWord, unitName, unitPath } from "@/lib/ui";
import { myWords } from "@/lib/words";

const PER_PAGE = 20;

/** One title for a page. "down": the catalog does not answer. null: no such title (use notFound()). */
export async function loadTitle(site: Site, id: string): Promise<Details | "down" | null> {
  return details(site, id).catch((error) => { if (error instanceof CatalogDown) return "down" as const; throw error; });
}

/** The catalog does not answer: the page keeps its frame. */
export function TitleDown({ site, retry }: { site: Site; retry: string }) {
  const t = wordsFor(site.language);
  return <Container className="py-10"><h1 className="sr-only">{t.noCatalog}</h1><Down t={t} retry={retry} /></Container>;
}

/** The page of a title: one banner, the episode list and the side card. `order` and `page` come from the address. */
export function TitleView({ site, title, order, page: pageNumber }: { site: Site; title: Details; order?: string; page?: string }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  const newestFirst = order !== "asc";
  const page = Math.max(1, Number(pageNumber) || 1);
  const sorted = sortUnits(title.units, newestFirst);
  const shown = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const first = sortUnits(title.units, false)[0];
  const authors = authorLine(title);
  const facts = [
    [t.status, statusWord(w, title.status)], [w.origin, title.country ? countryWord(w, title.country) : ""], [w.format, kindWord(w, title.kind)],
    [t.year, title.year ? String(title.year) : ""], [w.author, authors],
    [t.scoreWord, title.score ? `${(title.score / 10).toFixed(1)} / 10` : ""],
    ...title.facts.map((f) => [f.key === "volumes" ? w.volumes : f.key, f.value]),
  ].filter(([, v]) => v);
  const shade = `color-mix(in srgb, ${title.color || "var(--brand)"} 38%, #000)`; // dark enough for white text, also with a yellow cover
  return (
    <>
      <HistoryTracker id={title.id} title={title.name} poster={title.cover} />
      <div className="kit-on-media relative isolate flex min-h-52 items-center justify-center overflow-hidden md:min-h-72" style={{ background: shade }}>
        {title.banner && <img src={title.banner} alt="" width={1900} height={400} className="absolute inset-0 -z-10 size-full object-cover opacity-30" />}
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 px-5 py-10 text-center">
          {title.genres[0] && <span className="text-sm font-extrabold opacity-90">{title.genres.slice(0, 2).join(" · ")}</span>}
          <h1 className="line-clamp-3 text-3xl font-black leading-tight md:text-5xl" title={title.name} dir="auto">{title.name}</h1>
          {authors && <p className="text-base font-semibold opacity-90">{authors}</p>}
        </div>
      </div>

      <Container className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:gap-12">
        <section aria-labelledby="h-episodes" className="order-2 min-w-0 lg:order-1">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 id="h-episodes" className="text-xl font-black">{w.episodeList}{title.units.length ? <span className="ms-2 text-base font-bold text-muted-foreground">{title.units.length}</span> : null}</h2>
            {title.units.length > 1 && (
              <nav aria-label={w.episodeList} className="flex gap-1 text-sm">
                {[["desc", w.newestFirst], ["asc", w.oldestFirst]].map(([o, label]) => (
                  <Link key={o} href={href(pathOf(title), { order: o === "asc" ? "asc" : undefined })} scroll={false}
                    aria-current={(o === "desc") === newestFirst ? "true" : undefined}
                    className={`inline-flex min-h-8 items-center rounded-full px-3 ${(o === "desc") === newestFirst ? "bg-foreground font-extrabold text-background" : "text-muted-foreground hover:text-foreground"}`}>{label}</Link>
                ))}
              </nav>
            )}
          </div>
          {!shown.length ? <Empty text={t.noEpisodes} /> : (
            <ul className="divide-y divide-border">
              {shown.map((u) => (
                <li key={u.id}>
                  <Link href={unitPath(title.id, u)} data-ad-click="episode" className="flex min-h-[4.75rem] items-center gap-4 py-3 hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-[var(--brand)] sm:-mx-3 sm:px-3 sm:rounded-xl">
                    <span className="block size-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                      {(u.image || title.cover) && <img src={u.image || title.cover} alt="" width={128} height={128} loading="lazy" className="size-full object-cover object-top" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 font-extrabold" title={unitName(w, u)}>{unitName(w, u)}</span>
                      {u.date && <span className="block text-sm text-muted-foreground">{dateText(site.language, u.date)}</span>}
                    </span>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-muted-foreground">#{u.number}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Pager path={pathOf(title)} params={{ order: newestFirst ? undefined : "asc" }} page={page} hasNext={page * PER_PAGE < sorted.length} t={t} w={w} />
        </section>

        <aside className="order-1 lg:order-2 lg:sticky lg:top-4 lg:self-start" aria-label={t.details}>
          <div className="grid gap-5 rounded-[var(--kit-radius)] border border-border bg-card p-5">
            <div className="flex gap-2">
              {first ? <Link href={unitPath(title.id, first)} data-ad-click="episode" className="kit-button !h-12 min-w-0 flex-1 !rounded-full text-center">{w.readFirst}</Link>
                : <span className="flex h-12 flex-1 items-center justify-center rounded-full bg-secondary px-4 text-sm font-bold text-muted-foreground">{t.noEpisodes}</span>}
              <FavoriteButton id={title.id} title={title.name} poster={title.cover} />
              <ShareMenu t={shareWords(t)} title={title.name} compact
                className="inline-grid size-12 shrink-0 place-items-center rounded-full border border-border bg-background hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)]" />
            </div>
            <ResumeButton id={title.id} units={title.units.map((u) => u.id)} />
            {title.text && (
              <div>
                <h2 className="mb-1.5 text-sm font-black uppercase tracking-wide text-muted-foreground">{w.summary}</h2>
                <p className="max-h-56 overflow-y-auto pe-1 text-[0.95rem] leading-relaxed" dir="auto">{title.text}</p>
              </div>
            )}
            {title.genres.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label={t.genres}>
                {title.genres.map((g) => (
                  <li key={g}><Link href={href("/genres", { genre: g })} className="inline-flex h-8 items-center rounded-full bg-secondary px-3.5 text-sm font-bold hover:bg-border">{g}</Link></li>
                ))}
              </ul>
            )}
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
              {facts.map(([k, v]) => (<div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="font-bold" dir="auto">{v}</dd></div>))}
            </dl>
            <Link href={href("/report", { title: title.catalogId, catalog: title.catalog })} className="inline-flex min-h-8 items-center text-sm font-bold text-muted-foreground hover:text-foreground">{t.report}</Link>
          </div>
        </aside>
      </Container>

      <Container className="pb-4">
        <Related title={t.recommended} items={title.recommended} />
        <Related title={t.relations} items={title.related} />
      </Container>
    </>
  );
}

function Related({ title, items }: { title: string; items: Title[] }) {
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <SectionHead title={title} />
      <ScrollRow>
        {items.map((x) => <div key={x.id} className="w-[9.5rem] shrink-0 snap-start sm:w-44"><SeriesCard title={x} /></div>)}
      </ScrollRow>
    </section>
  );
}
