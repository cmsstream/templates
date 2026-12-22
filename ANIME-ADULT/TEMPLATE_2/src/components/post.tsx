// A release of the archive as one picture of the gallery, and the gallery itself.
import { Star } from "lucide-react";
import { pathOf } from "@/catalog";
import type { Title } from "@/catalog/types";
import type { Ctx } from "@/lib/page";
import { monthKey, monthLabel, numberText, scoreText } from "@/lib/format";
import { fill } from "@/lib/words";
import { Poster } from "@/components/ui";

const EPISODES_IN_POST = 4;

export const unitPath = (title: Pick<Title, "id">, unit: string | number) => `${pathOf(title)}/${unit}`;

function Byline({ title, c }: { title: Title; c: Ctx }) {
  const date = monthLabel(title.date, c.language, "short");
  return (
    <p className="cb-byline">
      {date ? <time dateTime={monthKey(title.date)}>{date}</time> : title.year ? <span>{title.year}</span> : null}
      {title.count ? <span>{numberText(title.count, c.language)} {c.t.episodes}</span> : null}
      {title.score != null && (
        <span className="inline-flex items-center gap-1" title={c.t.scoreWord}>
          <Star size={12} aria-hidden="true" />{scoreText(title.score)}
        </span>
      )}
    </p>
  );
}

/** One release: the whole cover with nothing on it, then the title, the facts and the first episodes. */
export function Post({ title, c }: { title: Title; c: Ctx }) {
  const count = title.count ?? 0;
  const shown = Math.min(count, EPISODES_IN_POST);
  return (
    <article className="cb-post">
      <a href={pathOf(title)} tabIndex={-1} aria-hidden="true"><Poster title={title} /></a>
      <div className="cb-post-body">
        <h2 className="cb-post-title" title={title.name}>
          <a href={pathOf(title)} dir="auto">{title.name}</a>
        </h2>
        <Byline title={title} c={c} />
        {shown > 0 && (
          <ul className="cb-eps" aria-label={c.t.episodes}>
            {Array.from({ length: shown }, (_, i) => (
              <li key={i}>
                <a className="cb-ep" href={unitPath(title, i + 1)} data-ad-click="episode" aria-label={`${c.t.episode} ${i + 1}`}>{i + 1}</a>
              </li>
            ))}
            {count > shown && (
              <li><a className="cb-ep cb-ep-more" href={`${pathOf(title)}#episodes`}>{fill(c.w.moreEpisodes, { n: count - shown })}</a></li>
            )}
          </ul>
        )}
      </div>
    </article>
  );
}

/** The releases of a page. */
export function PostList({ items, c }: { items: Title[]; c: Ctx }) {
  return <ul className="cb-gallery">{items.map((title) => <li key={title.id}><Post title={title} c={c} /></li>)}</ul>;
}

/** A small poster with a title under it (strips, grids). */
export function Mini({ title }: { title: Title }) {
  return (
    <a className="cb-mini" href={pathOf(title)} title={title.name}>
      <Poster title={title} />
      <span className="cb-mini-name" dir="auto">{title.name}</span>
    </a>
  );
}
