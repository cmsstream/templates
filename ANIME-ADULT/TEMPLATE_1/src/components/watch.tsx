import { Clapperboard, Clock, Flag, Layers, Play, SkipBack, SkipForward, Star, Tv } from "lucide-react";
import Link from "@/components/link";
import { pathOf, type Details, type Unit } from "@/catalog";
import { HistoryMark } from "@/components/history-mark";
import type { Labels } from "@/components/poster-card";
import { PosterCard } from "@/components/poster-card";
import { Rail } from "@/components/rail";
import { SaveButton } from "@/components/save-button";
import { Stage } from "@/components/stage";
import { WideToggle } from "@/components/wide-toggle";
import { number, scoreText } from "@/lib/format";
import { hrefOf } from "@/lib/params";
import { enumWord, fill } from "@/lib/words";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";

/** The watch layout: player, episode strip, facts and description on the left; the series on the right; similar titles below. */
export function Watch({ title, unit, labels }: { title: Details; unit?: Unit; labels: Labels }) {
  const { t, w, language } = labels;
  const units = title.units;
  const at = unit ? units.findIndex((u) => u.id === unit.id) : -1;
  const prev = at > 0 ? units[at - 1] : null;
  const next = at >= 0 && at < units.length - 1 ? units[at + 1] : null;
  const from = Math.max(0, (at < 0 ? 0 : at) - 60);
  const strip = units.slice(from, from + 120);
  const episodeLabel = unit ? `${t.episode} ${unit.number}` : title.name;
  const playable = unit ?? units[0]; // the title page plays the first episode; no episode = the stage says there is no video
  const facts: { icon: typeof Tv; label: string; value: string }[] = [
    ...(title.maker ? [{ icon: Clapperboard, label: w.studio, value: title.maker.name }] : []),
    ...(title.year ? [{ icon: Clock, label: t.year, value: String(title.year) }] : []),
    ...(title.count ? [{ icon: Layers, label: t.episodes, value: number(language, title.count) }] : []),
    ...(title.minutes ? [{ icon: Clock, label: w.length, value: fill(w.minutesShort, { n: title.minutes }) }] : []),
    ...(title.score !== null ? [{ icon: Star, label: t.scoreWord, value: `${scoreText(language, title.score)} / 10` }] : []),
    ...(title.kind ? [{ icon: Tv, label: t.kind, value: enumWord(w.kinds, title.kind) }] : []),
    ...(title.status ? [{ icon: Play, label: t.status, value: enumWord(w.statuses, title.status) }] : []),
  ];
  const others = title.otherNames.filter((n) => n && n !== title.name).slice(0, 3);
  const base = pathOf(title);
  const hasSide = title.related.length > 0;
  const control = "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold hover:bg-secondary";

  return (
    <div className="watch mx-auto grid max-w-[110rem] gap-x-6 gap-y-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:data-[wide=true]:grid-cols-1" data-wide="false">
      <HistoryMark id={title.id} title={title.name} poster={title.cover} path={unit ? `${base}/${unit.id}` : base} unit={unit?.number} />
      <div className="flex min-w-0 flex-col gap-5">
        <Stage
          catalogId={title.catalogId} episode={playable?.number ?? ""} poster={title.banner || title.cover}
          caption={playable ? `${t.episode} ${playable.number}` : title.name}
          reportHref={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`}
        />

        <div className="flex flex-wrap items-center gap-2">
          {prev ? <Link href={`${base}/${prev.id}`} rel="prev" data-ad-click="episode" className={control}><SkipBack size={16} aria-hidden="true" className="rtl:rotate-180" />{t.previousShort}</Link> : null}
          {next ? <Link href={`${base}/${next.id}`} rel="next" data-ad-click="episode" className={control}>{t.nextShort}<SkipForward size={16} aria-hidden="true" className="rtl:rotate-180" /></Link> : null}
          {!unit && units[0] ? <Link href={`${base}/${units[0].id}`} data-ad-click="episode" className="kit-button !rounded-full"><Play size={16} aria-hidden="true" className="me-2 rtl:rotate-180" />{w.firstEpisode}</Link> : null}
          {unit && <Link href={base} className={control}>{t.backToTitle}</Link>}
          <WideToggle />
          <Link href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`} className={`${control} ms-auto`}>
            <Flag size={16} aria-hidden="true" />{t.report}
          </Link>
        </div>

        {strip.length > 0 && (
          <section aria-label={w.episodeStrip}>
            <h2 className="mb-2 text-lg font-bold">{w.episodeStrip}</h2>
            <Rail label={w.episodeStrip}>
              {strip.map((u) => {
                const current = unit?.id === u.id;
                return (
                  <li key={u.id} className="w-[clamp(9rem,15vw,12rem)] shrink-0 snap-start">
                    <Link href={`${base}/${u.id}`} data-ad-click="episode" aria-current={current ? "true" : undefined}
                      className="group/ep block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]">
                      <span className={`relative block aspect-video overflow-hidden rounded-xl bg-secondary ${current ? "ring-2 ring-[var(--brand)]" : ""}`}>
                        {u.image ? <img src={u.image} alt="" width={320} height={180} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover/ep:scale-105 motion-reduce:transition-none" /> : null}
                        <span className="kit-on-media absolute start-1.5 bottom-1.5 rounded-md bg-black/65 px-2 py-0.5 text-xs font-bold">{u.number}</span>
                      </span>
                      <span className="mt-1 block truncate text-sm font-medium">{t.episode} {u.number}{current && <span className="sr-only"> · {w.nowSelected}</span>}</span>
                    </Link>
                  </li>
                );
              })}
            </Rail>
          </section>
        )}

        <div className="flex flex-col gap-3">
          <h1 className="text-2xl font-extrabold leading-tight md:text-3xl" dir="auto">{title.name}</h1>
          {unit && <p className="text-lg font-semibold text-muted-foreground">{episodeLabel}</p>}
          {others.length > 0 && <p className="text-sm text-muted-foreground"><span className="font-semibold">{w.alsoKnownAs}:</span> <span dir="auto">{others.join(" · ")}</span></p>}
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {facts.map((f) => (
              <li key={f.label} className="inline-flex items-center gap-1.5">
                <f.icon size={16} aria-hidden="true" className="text-muted-foreground" />
                <span className="text-muted-foreground">{f.label}</span><span className="font-semibold">{f.value}</span>
              </li>
            ))}
            {title.facts.map((f) => (
              <li key={f.key} className="inline-flex items-center gap-1.5"><span className="text-muted-foreground">{f.key}</span><span className="font-semibold">{f.value}</span></li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2">
            <SaveButton variant="pill" item={{ id: title.id, title: title.name, poster: title.cover }} />
            <ShareMenu t={shareWords(t)} title={unit ? `${title.name} - ${t.episode} ${unit.number}` : title.name} className={control} />
          </div>
          {title.tags.length + title.genres.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label={t.genres}>
              {title.genres.map((g) => (
                <li key={`g${g}`}><Link href={hrefOf("/browse", {}, { genres: [g] })} className="inline-flex min-h-9 items-center rounded-full border-2 px-3.5 text-sm font-semibold hover:bg-secondary" style={{ borderColor: "var(--brand)" }}>{g}</Link></li>
              ))}
              {title.tags.slice(0, 18).map((tag) => (
                <li key={`t${tag}`}><Link href={hrefOf("/browse", {}, { tags: [tag] })} className="inline-flex min-h-9 items-center rounded-full border px-3 text-sm hover:bg-secondary" style={{ borderColor: "color-mix(in srgb, var(--brand) 55%, var(--kit-border))" }}>{tag}</Link></li>
              ))}
            </ul>
          )}
          {title.text && <p dir="auto" className="max-w-4xl whitespace-pre-line leading-relaxed text-muted-foreground">{title.text}</p>}
        </div>
      </div>

      {hasSide && (
        <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start" aria-labelledby="related-title">
          <h2 id="related-title" className="mb-3 text-lg font-bold">{w.relatedSeries}</h2>
          <ul className="flex flex-col gap-2">
            {title.related.slice(0, 10).map((r) => (
              <li key={r.id}>
                <Link href={pathOf(r)} title={r.name} className="flex min-h-16 items-center gap-3 rounded-xl border bg-card/60 p-2 hover:bg-secondary">
                  {r.cover ? <img src={r.cover} alt="" width={96} height={144} loading="lazy" className="aspect-[2/3] w-24 shrink-0 rounded-lg object-cover" /> : <span className="aspect-[2/3] w-24 shrink-0 rounded-lg bg-secondary" />}
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{enumWord(w.relations, r.relation)}</span>
                    <span className="line-clamp-2 font-semibold leading-snug" dir="auto">{r.name}</span>
                    {r.year ? <span className="text-sm text-muted-foreground">{r.year}</span> : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}

      {title.recommended.length > 0 && (
        <section aria-labelledby="similar-title" className="min-w-0 lg:col-span-full">
          <h2 id="similar-title" className="mb-4 text-xl font-bold md:text-2xl">{w.moreLikeThis}</h2>
          <Rail label={w.moreLikeThis}>
            {title.recommended.map((r) => <li key={r.id} className="w-[clamp(11rem,18vw,15rem)] shrink-0 snap-start"><PosterCard title={r} labels={labels} /></li>)}
          </Rail>
        </section>
      )}
    </div>
  );
}
