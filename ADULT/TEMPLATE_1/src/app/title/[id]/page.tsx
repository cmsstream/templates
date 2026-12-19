import { CalendarDays, Clock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { channel, details, facets, list, pathOf } from "@/catalog";
import { ClampText } from "@/components/clamp-text";
import { PlayerStage, type Source } from "@/components/player-stage";
import { Rating } from "@/components/rating";
import { SectionHead } from "@/components/section";
import { Unavailable } from "@/components/states";
import { Thumb } from "@/components/thumb";
import { HistoryMark, TitleActions } from "@/components/title-actions";
import { SideCard, VideoGrid } from "@/components/video-card";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { dayText, minutesText } from "@/lib/format";
import { textFor } from "@/lib/words";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

// No source is connected yet: a later task fills this list.
const sources: Source[] = [];

const pill = "inline-flex min-h-9 items-center rounded-full border border-border bg-secondary px-3 text-xs font-semibold hover:border-[var(--brand)]";

export default async function TitlePage({ params }: Props) {
  const site = await getSite();
  const t = textFor(site.language);
  const lang = site.language;
  const { id } = await params;
  let title;
  try {
    title = await details(site, id);
  } catch {
    return <Unavailable t={t} retry={`/title/${id}`} heading={t.videos} />;
  }
  if (!title) notFound();

  const makerId = title.maker?.id;
  const [maker, fac, more] = await Promise.all([
    makerId ? channel(makerId).catch(() => null) : null,
    facets(site).catch(() => null),
    makerId ? list(site, { maker: makerId }).catch(() => null) : null,
  ]);
  const known = new Map((fac?.tags ?? []).map((x) => [x.name.toLowerCase(), x.id]));
  const reportHref = `/report?title=${title.catalogId}&catalog=${title.catalog}`;
  const date = dayText(title.date, lang);
  const length = minutesText(title.minutes, lang);
  const fromChannel = (more?.items ?? []).filter((x) => x.id !== title.id).slice(0, 10);

  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      <HistoryMark id={title.id} title={title.name} poster={title.cover} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="grid min-w-0 content-start gap-4">
          <PlayerStage sources={sources} poster={title.banner || title.cover} reportHref={reportHref} t={t} />
          <div className="grid gap-2.5">
            <h1 className="break-words text-lg font-extrabold leading-snug md:text-2xl" dir="auto">{title.name}</h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              <Rating score={title.score} label={t.ratingLabel} />
              {date && <span className="inline-flex items-center gap-1.5" title={t.published}><CalendarDays className="size-4" aria-hidden="true" /><span className="sr-only">{t.published}</span>{date}</span>}
              {length && <span className="inline-flex items-center gap-1.5" title={t.duration}><Clock className="size-4" aria-hidden="true" /><span className="sr-only">{t.duration}</span>{length}</span>}
            </p>
            <TitleActions item={{ id: title.id, title: title.name, poster: title.cover }} reportHref={reportHref} />
          </div>

          {title.maker && (
            <section aria-label={t.channelWord} className="flex items-center gap-3 rounded-[var(--r)] border border-border bg-card p-2.5">
              <Link href={`/channel/${title.maker.id}`} className="block w-24 shrink-0 sm:w-28" aria-label={title.maker.name}>
                <Thumb src={maker?.image} seed={title.maker.name} fit="contain" className="rounded-[var(--r)] border border-border" width={224} height={126} />
              </Link>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t.channelWord}</p>
                <Link href={`/channel/${title.maker.id}`} className="block truncate text-base font-extrabold hover:text-[var(--brand)] hover:underline" dir="auto">{title.maker.name}</Link>
                <Link href={`/channel/${title.maker.id}`} className="text-sm text-muted-foreground hover:text-foreground hover:underline">{t.videosFromChannel}</Link>
              </div>
            </section>
          )}

          {title.people.length > 0 && (
            <section aria-label={t.performers}>
              <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-muted-foreground">{t.performers}</h2>
              <ul className="flex flex-wrap gap-2">
                {title.people.map((p) => (
                  <li key={p.id}>
                    <Link href={`/performer/${p.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-secondary pe-3.5 ps-1 text-sm font-semibold hover:border-[var(--brand)]">
                      <Thumb src={p.image} seed={p.name} ratio="1 / 1" width={80} height={80} className="size-9 rounded-full" />
                      <span className="max-w-40 truncate" dir="auto">{p.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {title.tags.length > 0 && (
            <section aria-label={t.tags}>
              <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-muted-foreground">{t.tags}</h2>
              <ul className="flex flex-wrap gap-1.5">
                {title.tags.map((name) => {
                  const tagId = known.get(name.toLowerCase());
                  return (
                    <li key={name}>
                      <Link href={tagId ? `/search?tag=${tagId}` : `/search?q=${encodeURIComponent(name)}`} className={pill}>{name}</Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {title.text && (
            <section aria-label={t.description} className="rounded-[var(--r)] border border-border bg-card p-3.5">
              <h2 className="mb-1.5 text-sm font-extrabold uppercase tracking-wide text-muted-foreground" dir="auto">{t.description}</h2>
              <ClampText text={title.text} />
            </section>
          )}
        </div>

        {title.recommended.length > 0 && (
          <aside aria-label={t.relatedVideos} className="min-w-0">
            <h2 className="mb-2.5 flex items-center gap-2 text-base font-extrabold">
              <span className="h-5 w-1 rounded-full bg-[var(--brand)]" aria-hidden="true" />{t.relatedVideos}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {title.recommended.slice(0, 12).map((r) => <li key={r.id} className="min-w-0"><SideCard title={r} t={t} lang={lang} /></li>)}
            </ul>
          </aside>
        )}
      </div>

      {fromChannel.length > 0 && title.maker && (
        <section className="mt-8">
          <SectionHead title={t.moreFromChannel} more={t.viewMore} href={`/channel/${title.maker.id}`} />
          <VideoGrid items={fromChannel} t={t} lang={lang} wide />
        </section>
      )}
    </>
  );
}
