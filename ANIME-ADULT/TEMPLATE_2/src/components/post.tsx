// The release "post" of the blog, its compact row, and the list that puts month ribbons between the posts.
import { Star } from "lucide-react";
import { pathOf } from "@/catalog";
import type { Title } from "@/catalog/types";
import type { Ctx } from "@/lib/page";
import { monthKey, monthLabel, numberText, scoreText } from "@/lib/format";
import { fill, pick } from "@/lib/words";
import { GenreLinks, Poster } from "@/components/ui";

const EPISODES_IN_POST = 12;

export const unitPath = (title: Pick<Title, "id">, unit: string | number) => `${pathOf(title)}/${unit}`;

function Byline({ title, c, short = true }: { title: Title; c: Ctx; short?: boolean }) {
  const date = monthLabel(title.date, c.language, "short");
  return (
    <p className="cb-byline">
      {date ? <time dateTime={monthKey(title.date)}>{date}</time> : title.year ? <span>{title.year}</span> : null}
      {title.maker && <span dir="auto">{title.maker.name}</span>}
      {title.count ? <span>{numberText(title.count, c.language)} {c.t.episodes}</span> : null}
      {!short && title.kind && <span>{pick(c.w.kinds, title.kind)}</span>}
      {title.score != null && (
        <span className="inline-flex items-center gap-1" title={c.t.scoreWord}>
          <Star size={12} aria-hidden="true" />{scoreText(title.score)}
        </span>
      )}
    </p>
  );
}

/** One release post: poster, heading, byline, two lines of text, genres and numbered episode buttons. */
export function Post({ title, c }: { title: Title; c: Ctx }) {
  const count = title.count ?? 0;
  const shown = Math.min(count, EPISODES_IN_POST);
  return (
    <article className="cb-post">
      <a href={pathOf(title)} tabIndex={-1} aria-hidden="true"><Poster title={title} /></a>
      <div className="cb-post-body">
        <h3 className="cb-post-title" title={title.name}>
          <a href={pathOf(title)} dir="auto">{title.name}</a> {title.adult && <span className="cb-badge">{c.w.adultBadge}</span>}
        </h3>
        <Byline title={title} c={c} />
        {title.text && <p className="cb-excerpt" dir="auto">{title.text}</p>}
        <GenreLinks genres={title.genres} />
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

/** The compact form of a post, for search results. */
export function PostRow({ title, c }: { title: Title; c: Ctx }) {
  return (
    <li className="cb-row">
      <a href={pathOf(title)} tabIndex={-1} aria-hidden="true"><Poster title={title} /></a>
      <div className="min-w-0">
        <h2 className="cb-row-title" title={title.name}><a href={pathOf(title)} dir="auto">{title.name}</a></h2>
        <Byline title={title} c={c} short={false} />
        <GenreLinks genres={title.genres} max={3} />
      </div>
    </li>
  );
}

/** The posts of a page. When the list is sorted by date, a month ribbon opens each group. */
export function PostList({ items, c, ribbons }: { items: Title[]; c: Ctx; ribbons: boolean }) {
  let last = "";
  return (
    <div className="grid gap-4">
      {items.map((title) => {
        const key = ribbons ? monthKey(title.date) : "";
        const ribbon = key && key !== last ? monthLabel(title.date, c.language) : "";
        if (key) last = key;
        return (
          <div key={title.id} className="grid gap-4">
            {ribbon && <h2 className="cb-month"><span>{ribbon}</span></h2>}
            <Post title={title} c={c} />
          </div>
        );
      })}
    </div>
  );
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
