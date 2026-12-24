import { Play, Flag, ExternalLink } from "lucide-react";
import Link from "@/components/link";
import type { Details, Title, Unit } from "@/catalog/types";
import { EpisodeList } from "@/components/episodes";
import { HistoryMark } from "@/components/history-mark";
import { ListButton } from "@/components/list-button";
import { wordsFor } from "@/kit/text";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";
import { countryName, dateText, duration } from "@/lib/format";
import { fact } from "@/lib/tiles";
import { fill, myWords } from "@/lib/words";

type Props = { title: Details; language: string; modal: boolean; season: number; units: Unit[] };

const CREW: Record<string, "creator" | "director" | "writers"> = { Creator: "creator", Director: "director", Screenplay: "writers", Writer: "writers" };

/** A link to another title. In the modal it is a soft link (the modal changes); on the full page it is a plain link. */
function TitleLink({ modal, id, className, children, label }: { modal: boolean; id: string; className?: string; children: React.ReactNode; label?: string }) {
  return modal
    ? <Link href={`/title/${id}`} prefetch={false} className={className} aria-label={label}>{children}</Link>
    : <a href={`/title/${id}`} className={className} aria-label={label}>{children}</a>;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <p className="text-sm leading-relaxed"><span className="text-muted-foreground">{label}: </span>{children}</p>;
}

/** The title screen: big backdrop, buttons, facts in two columns, episodes, more like this, about. The same in the modal and on the page. */
export function TitleView({ title, language, modal, season, units }: Props) {
  const t = wordsFor(language);
  const m = myWords(language);
  const rated = fact(title, "Rated");
  const tagline = fact(title, "tagline");
  const scores = title.facts.filter((f) => f.key !== "Rated" && f.key !== "tagline");
  const groups = { creator: [] as string[], director: [] as string[], writers: [] as string[] };
  const cast: string[] = [];
  for (const p of title.people) {
    const kind = CREW[p.role];
    if (kind) groups[kind].push(p.name); else cast.push(p.name);
  }
  const tv = title.kind === "TV";
  const length = duration(title.minutes, language);
  const H = modal ? "h2" : "h1";
  const pad = modal ? "px-5 md:px-10" : "px-[var(--gutter)]";
  const similar = title.recommended.slice(0, 12);
  const poster = title.banner || title.cover;
  return (
    <article className="pb-10">
      <section className={`kit-on-media relative isolate flex items-end overflow-hidden bg-[var(--kit-surface-2)] ${modal ? "aspect-video min-h-64" : "min-h-[26rem] h-[clamp(26rem,72svh,52rem)]"}`}>
        {poster && <img src={poster} alt="" width={1280} height={720} fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 size-full object-cover object-[50%_20%]" />}
        <div className="nf-fade-side absolute inset-0 -z-10" aria-hidden="true" />
        <div className="nf-fade-bottom absolute inset-0 -z-10" aria-hidden="true" />
        <div className={`w-full ${pad} pb-6 md:pb-10`}>
          <H id="title-heading" className="m-0 max-w-[min(34rem,100%)]">
            {title.logo ? (
              <img src={title.logo} alt={title.name} width={500} height={200} className="max-h-[clamp(4rem,12vw,8rem)] w-auto max-w-full object-contain object-left rtl:object-right" />
            ) : (
              <span className="block text-[clamp(1.8rem,5vw,3.6rem)] font-black leading-none tracking-tight [text-shadow:0_2px_20px_rgb(0_0_0/0.5)] [overflow-wrap:anywhere]" dir="auto">{title.name}</span>
            )}
          </H>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link href={`/title/${title.id}/watch`} prefetch={false} className="inline-flex min-h-11 items-center gap-2 rounded-[calc(var(--kit-radius)*0.5)] bg-white px-6 font-bold text-black hover:bg-white/80 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white md:px-8 md:text-lg">
              <Play className="size-5 fill-current" aria-hidden="true" />{m.play}
            </Link>
            <ListButton id={title.id} name={title.name} poster={title.cover || title.banner} variant="media" />
            <ShareMenu t={shareWords(t)} title={title.name} compact
              className="inline-grid size-11 shrink-0 place-items-center rounded-full border-2 border-white/60 bg-black/40 text-white backdrop-blur hover:border-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white" />
            {title.trailer && (
              <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(title.trailer)}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[calc(var(--kit-radius)*0.5)] bg-white/25 px-4 text-sm font-semibold text-white backdrop-blur hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
                <ExternalLink className="size-4" aria-hidden="true" />{t.watchTrailer}
              </a>
            )}
          </div>
        </div>
      </section>

      <div className={`mt-6 grid gap-x-10 gap-y-5 ${pad} lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`}>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            {!!title.score && <span className="font-bold text-foreground"><span className="sr-only">{t.rating} </span>{title.score}%</span>}
            {title.year && <span>{title.year}</span>}
            {rated && <span className="border border-[color-mix(in_srgb,var(--kit-text)_45%,transparent)] px-1.5 text-xs font-semibold text-foreground"><span className="sr-only">{t.rated}: </span>{rated}</span>}
            {length && <span>{length}</span>}
            {tv && title.count ? <span>{fill(m.episodeCount, { n: title.count })}</span> : null}
            <span>{tv ? m.kindSeries : m.kindFilm}</span>
          </p>
          {tagline && <p className="mt-3 text-base italic text-muted-foreground">“{tagline}”</p>}
          {title.text && <p className="mt-3 text-[0.95rem] leading-relaxed" dir="auto">{title.text}</p>}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          {!!cast.length && <Row label={m.cast}>{cast.slice(0, 4).join(", ")}</Row>}
          {!!title.genres.length && <Row label={t.genres}>{title.genres.join(", ")}</Row>}
          {!!groups.director.length && <Row label={m.director}>{groups.director.join(", ")}</Row>}
          {!!groups.creator.length && <Row label={m.creator}>{groups.creator.join(", ")}</Row>}
        </div>
      </div>

      {tv && title.seasons.length > 0 && (
        <section className={`mt-8 ${pad}`} aria-label={t.episodes}>
          <EpisodeList id={title.id} seasons={title.seasons} initial={season} units={units} />
        </section>
      )}

      {!!similar.length && (
        <section className={`mt-10 ${pad}`} aria-labelledby="similar-heading">
          <h2 id="similar-heading" className="mb-4 text-xl font-bold">{m.moreLikeThis}</h2>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {similar.map((s: Title) => (
              <li key={s.id} className="min-w-0 overflow-hidden rounded-[calc(var(--kit-radius)*0.5)] bg-secondary">
                <TitleLink modal={modal} id={s.id} className="block h-full focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-[var(--kit-text)]">
                  <span className="relative block aspect-video bg-[var(--kit-surface-2)]">
                    {s.banner || s.cover ? <img src={s.banner || s.cover} alt="" width={640} height={360} loading="lazy" decoding="async" className="size-full object-cover" /> : null}
                    {s.minutes ? <span className="kit-on-media absolute end-2 top-2 rounded bg-black/65 px-1.5 text-xs font-semibold">{duration(s.minutes, language)}</span> : null}
                  </span>
                  <span className="flex flex-col gap-1 p-3">
                    <span className="line-clamp-1 text-sm font-bold" title={s.name} dir="auto">{s.name}</span>
                    <span className="text-xs text-muted-foreground">{[s.year, s.kind === "TV" ? m.kindSeries : m.kindFilm].filter(Boolean).join(" · ")}</span>
                    {s.text && <span className="line-clamp-3 text-xs leading-snug text-muted-foreground" dir="auto">{s.text}</span>}
                  </span>
                </TitleLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={`mt-10 ${pad}`} aria-labelledby="about-heading">
        <h2 id="about-heading" className="mb-3 text-xl font-bold">{fill(m.aboutTitle, { title: title.name })}</h2>
        <div className="flex flex-col gap-1.5">
          {!!groups.director.length && <Row label={m.director}>{groups.director.join(", ")}</Row>}
          {!!groups.creator.length && <Row label={m.creator}>{groups.creator.join(", ")}</Row>}
          {!!groups.writers.length && <Row label={m.writers}>{groups.writers.join(", ")}</Row>}
          {!!cast.length && <Row label={m.cast}>{cast.join(", ")}</Row>}
          {!!title.genres.length && <Row label={t.genres}>{title.genres.join(", ")}</Row>}
          {title.maker && <Row label={t.studios}>{title.maker.name}</Row>}
          {title.country && <Row label={m.country}>{countryName(title.country, language)}</Row>}
          {title.date && <Row label={t.aired}>{dateText(title.date, language)}</Row>}
          {!!title.otherNames.length && <Row label={m.originalTitle}>{title.otherNames.join(", ")}</Row>}
          {rated && <Row label={t.rated}>{rated}</Row>}
          {scores.map((f) => <Row key={f.key} label={f.key}>{f.value}</Row>)}
        </div>
        <p className="mt-5">
          <Link href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`} prefetch={false}
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground underline hover:text-foreground">
            <Flag className="size-4" aria-hidden="true" />{t.report}
          </Link>
        </p>
      </section>
      <HistoryMark id={title.id} title={title.name} poster={title.banner || title.cover} path={`/title/${title.id}`} />
    </article>
  );
}
