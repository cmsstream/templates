import Link from "@/components/link";
import { Rating } from "./rating";
import { SaveButton } from "./save-button";
import { Thumb } from "./thumb";
import type { Title } from "@/catalog/types";
import { dayText, minutesText } from "@/lib/format";
import type { T } from "@/lib/words";

/** The card of a video: 16:9 picture, duration, two lines of title, channel, then date and score on one line. */
export function VideoCard({ title, t, lang, eager = false }: { title: Title; t: T; lang: string; eager?: boolean }) {
  const href = `/title/${title.id}`;
  const length = minutesText(title.minutes, lang);
  const date = dayText(title.date, lang);
  return (
    <article className="group/card relative min-w-0">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-[var(--r)] bg-secondary">
          <Thumb src={title.cover} seed={title.name} eager={eager}>
            {length && (
              <span className="kit-on-media absolute bottom-1 end-1 rounded-sm bg-black/80 px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums text-white">
                {length}
              </span>
            )}
          </Thumb>
        </Link>
        <SaveButton item={{ id: title.id, title: title.name, poster: title.cover }} />
      </div>
      <h3 className="mt-1.5 text-[13px] font-bold leading-snug">
        <Link href={href} title={title.name} className="line-clamp-2 break-words hover:text-[var(--brand)] hover:underline" dir="auto">{title.name}</Link>
      </h3>
      {title.maker && (
        <Link href={`/channel/${title.maker.id}`} className="block min-h-6 truncate py-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:underline" dir="auto">
          {title.maker.name}
        </Link>
      )}
      {(date || title.score !== null) && (
        <p className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">{date}</span>
          <Rating score={title.score} label={t.ratingLabel} />
        </p>
      )}
    </article>
  );
}

/** The small horizontal card for a column of related videos. */
export function SideCard({ title, t, lang }: { title: Title; t: T; lang: string }) {
  const href = `/title/${title.id}`;
  const length = minutesText(title.minutes, lang);
  return (
    <article className="group/card flex min-w-0 gap-2.5">
      <div className="relative w-[9.5rem] shrink-0 sm:w-44 lg:w-36 xl:w-40">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-[var(--r)] bg-secondary">
          <Thumb src={title.cover} seed={title.name} width={240} height={135}>
            {length && (
              <span className="kit-on-media absolute bottom-1 end-1 rounded-sm bg-black/80 px-1 py-0.5 text-[10px] font-bold leading-none tabular-nums text-white">{length}</span>
            )}
          </Thumb>
        </Link>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-[13px] font-bold leading-snug">
          <Link href={href} title={title.name} className="line-clamp-2 break-words hover:text-[var(--brand)] hover:underline" dir="auto">{title.name}</Link>
        </h3>
        {title.maker && (
          <Link href={`/channel/${title.maker.id}`} className="mt-0.5 block truncate text-xs text-muted-foreground hover:text-foreground hover:underline" dir="auto">{title.maker.name}</Link>
        )}
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span>{dayText(title.date, lang)}</span>
          <Rating score={title.score} label={t.ratingLabel} />
        </p>
      </div>
    </article>
  );
}

/** The grid of video cards: 2 columns on a phone, 5 on a wide screen. */
export function VideoGrid({ items, t, lang, eagerFirst = 0, wide = false }: { items: Title[]; t: T; lang: string; eagerFirst?: number; wide?: boolean }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 sm:gap-x-3 ${wide ? "lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6" : "md:grid-cols-3 xl:grid-cols-4 min-[1360px]:grid-cols-5"}`}>
      {items.map((title, i) => (
        <li key={title.id} className="min-w-0"><VideoCard title={title} t={t} lang={lang} eager={i < eagerFirst} /></li>
      ))}
    </ul>
  );
}
