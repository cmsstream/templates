// The four display modes of the result list. Server components.
import Link from "@/components/link";
import { pathOf, type Title } from "@/catalog";
import { KindLabel, Stars, Cover } from "./bits";
import { TagLink } from "./tags";
import { authorsOf, formatDate, formatNumber, groupTags } from "@/lib/gallery";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";

export type Ctx = { t: Words; m: MyWords; language: string; groups: Map<string, string> };

const firstTags = (title: Title, count: number) => [
  ...title.genres.slice(0, 2).map((name) => ({ name, kind: "genres" as const })),
  ...title.tags.map((name) => ({ name, kind: "tags" as const })),
].slice(0, count);

function TitleLink({ title }: { title: Title }) {
  return <Link href={pathOf(title)} prefetch={false} className="eh-title" title={title.name} dir="auto">{title.name}</Link>;
}

export function Minimal({ items, ctx }: { items: Title[]; ctx: Ctx }) {
  const { m, t, language } = ctx;
  return (
    <table className="eh-table eh-minimal">
      <thead><tr><th>{m.colType}</th><th>{m.colTitle}</th><th>{m.colPosted}</th><th>{m.colScore}</th></tr></thead>
      <tbody>
        {items.map((title) => (
          <tr key={title.id}>
            <td className="c-type"><KindLabel kind={title.kind} t={m} /></td>
            <td className="c-main"><TitleLink title={title} /></td>
            <td className="c-date">{formatDate(title.date, language)}</td>
            <td className="c-score"><Stars score={title.score} label={t.scoreWord} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Compact({ items, ctx, eager }: { items: Title[]; ctx: Ctx; eager: number }) {
  const { m, t, language } = ctx;
  return (
    <table className="eh-table eh-compact">
      <thead><tr><th>{m.colType}</th><th><span className="sr-only">{m.cover}</span></th><th>{m.colTitle}</th><th>{m.colAuthor}</th><th>{m.colChapters}</th></tr></thead>
      <tbody>
        {items.map((title, i) => {
          const author = authorsOf(title)[0]?.name;
          return (
            <tr key={title.id}>
              <td className="c-type">
                <KindLabel kind={title.kind} t={m} />
                <span className="c-date">{formatDate(title.date, language)}</span>
              </td>
              <td className="c-cover">
                <Link href={pathOf(title)} prefetch={false} tabIndex={-1} aria-label={title.name} className="eh-thumb">
                  <Cover src={title.cover} alt="" width={56} height={84} lazy={i >= eager} color={title.color} />
                </Link>
                {title.cover && (
                  <span className="eh-peek" aria-hidden="true">
                    <Cover src={title.cover} alt="" width={220} height={330} color={title.color} />
                  </span>
                )}
              </td>
              <td className="c-main">
                <TitleLink title={title} />
                <span className="eh-mini-tags">
                  {firstTags(title, 6).map((tag) => <TagLink key={tag.kind + tag.name} tag={tag} small />)}
                </span>
              </td>
              <td className="c-author">{author}</td>
              <td className="c-count">
                {title.count !== null && <span>{formatNumber(title.count, language)}</span>}
                <Stars score={title.score} label={t.scoreWord} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function Extended({ items, ctx, eager }: { items: Title[]; ctx: Ctx; eager: number }) {
  const { m, t, language, groups } = ctx;
  return (
    <table className="eh-table eh-extended">
      <thead><tr><th><span className="sr-only">{m.cover}</span></th><th>{m.colTitle}</th></tr></thead>
      <tbody>
        {items.map((title, i) => {
          const rows = groupTags(title, groups, t.genres, m.unknownGroup);
          const authors = authorsOf(title).map((p) => p.name).join(", ");
          return (
            <tr key={title.id}>
              <td className="c-cover">
                <Link href={pathOf(title)} prefetch={false} tabIndex={-1} aria-label={title.name} className="eh-thumb">
                  <Cover src={title.cover} alt="" width={130} height={195} lazy={i >= eager} color={title.color} />
                </Link>
              </td>
              <td className="c-main">
                <div className="eh-ext-head">
                  <KindLabel kind={title.kind} t={m} />
                  <TitleLink title={title} />
                </div>
                <p className="eh-meta">
                  {[formatDate(title.date, language), authors,
                    title.count !== null ? `${m.chapters}: ${formatNumber(title.count, language)}` : ""].filter(Boolean).join(" · ")}
                  {title.score !== null && <> <Stars score={title.score} label={t.scoreWord} /></>}
                </p>
                <dl className="eh-groups">
                  {rows.map(([group, tags]) => (
                    <div key={group}>
                      <dt>{group}</dt>
                      <dd>{tags.slice(0, 14).map((tag) => <TagLink key={tag.kind + tag.name} tag={tag} small />)}</dd>
                    </div>
                  ))}
                </dl>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function Thumbnails({ items, ctx, eager }: { items: Title[]; ctx: Ctx; eager: number }) {
  const { m, language } = ctx;
  return (
    <ul className="eh-grid">
      {items.map((title, i) => (
        <li key={title.id}>
          <TitleLink title={title} />
          <Link href={pathOf(title)} prefetch={false} tabIndex={-1} aria-label={title.name} className="eh-thumb">
            <Cover src={title.cover} alt="" width={160} height={240} lazy={i >= eager} color={title.color} />
          </Link>
          <div className="eh-grid-foot">
            <KindLabel kind={title.kind} t={m} />
            <span>{formatDate(title.date, language)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
