// Small building blocks of the classic blog look. Server-safe: no hooks, no state.
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { Title } from "@/catalog/types";
import type { MyWords } from "@/lib/words";
import { fill } from "@/lib/words";

/** A poster (2:3) with a calm fallback when the catalog has no picture. */
export function Poster({ title, lazy = true, className = "" }: { title: Pick<Title, "name" | "cover" | "color">; lazy?: boolean; className?: string }) {
  return (
    <span className={`cb-poster ${className}`}>
      {title.cover ? (
        <img src={title.cover} alt={title.name} width={230} height={345} loading={lazy ? "lazy" : "eager"} decoding="async" />
      ) : (
        <span className="cb-poster-blank" aria-hidden="true" style={title.color ? { background: `linear-gradient(160deg, color-mix(in srgb, ${title.color} 40%, var(--kit-surface)), var(--kit-surface-2))` } : undefined}>
          {title.name.trim().charAt(0).toUpperCase()}
        </span>
      )}
    </span>
  );
}

export const genreHref = (name: string) => `/genre/${encodeURIComponent(name)}`;

export function GenreLinks({ genres, max = 4 }: { genres: string[]; max?: number }) {
  if (!genres.length) return null;
  return (
    <ul className="cb-chips">
      {genres.slice(0, max).map((g) => (
        <li key={g}><a className="cb-chip" href={genreHref(g)}>{g}</a></li>
      ))}
    </ul>
  );
}

export function Crumbs({ label, items }: { label: string; items: { name: string; href?: string }[] }) {
  return (
    <nav className="cb-crumbs" aria-label={label}>
      <ol>
        {items.map((item, index) => (
          <li key={`${item.name}-${index}`} title={item.name}>
            {item.href ? <a href={item.href} dir="auto">{item.name}</a> : <span aria-current="page" dir="auto">{item.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The catalog does not answer, or there is nothing to show: a calm box with a way out. */
export function Notice({ text, action }: { text: string; action?: { label: string; href: string } }) {
  return (
    <div className="cb-notice" role="status">
      <p dir="auto">{text}</p>
      {action && <a className="cb-btn" href={action.href} dir="auto">{action.label}</a>}
    </div>
  );
}

export function SearchBox({ label, placeholder, value = "" }: { label: string; placeholder: string; value?: string }) {
  return (
    <form action="/search" method="get" role="search" className="cb-searchbox">
      <input type="search" name="q" defaultValue={value} placeholder={placeholder} aria-label={label} maxLength={100} autoComplete="off" />
      <button type="submit" aria-label={label}><Search size={18} aria-hidden="true" /></button>
    </form>
  );
}

export type SortItem = { key: string; label: string; href: string };

export function SortBar({ label, items, current }: { label: string; items: SortItem[]; current: string }) {
  return (
    <nav className="cb-sortbar" aria-label={label}>
      <span dir="auto">{label}</span>
      {items.map((item) => (
        <a key={item.key} href={item.href} aria-current={item.key === current ? "true" : undefined} dir="auto">{item.label}</a>
      ))}
    </nav>
  );
}

/** "Older / Newer" and the page numbers. The catalog does not know the last page, so the numbers stop at the next one. */
export function Pager({ page, hasNext, hrefFor, previous, next, w }: {
  page: number; hasNext: boolean; hrefFor: (page: number) => string; previous: string; next: string; w: MyWords;
}) {
  if (page <= 1 && !hasNext) return null;
  const wanted = new Set([1, page - 2, page - 1, page, hasNext ? page + 1 : 0].filter((n) => n >= 1));
  const numbers = [...wanted].sort((a, b) => a - b);
  return (
    <nav className="cb-pager" aria-label={w.pagination}>
      <ul>
        <li>
          {page > 1 ? (
            <a href={hrefFor(page - 1)} rel="prev"><ChevronLeft size={16} className="rtl:rotate-180" aria-hidden="true" />{previous}</a>
          ) : (
            <span className="cb-pg cb-pg-off" aria-disabled="true"><ChevronLeft size={16} className="rtl:rotate-180" aria-hidden="true" />{previous}</span>
          )}
        </li>
        {numbers.map((n, index) => (
          <li key={n} className="contents">
            {index > 0 && n - numbers[index - 1] > 1 && <span className="cb-pg cb-gap" aria-hidden="true">…</span>}
            <a href={hrefFor(n)} aria-current={n === page ? "page" : undefined} aria-label={fill(w.pageN, { n })}>{n}</a>
          </li>
        ))}
        <li>
          {hasNext ? (
            <a href={hrefFor(page + 1)} rel="next">{next}<ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" /></a>
          ) : (
            <span className="cb-pg cb-pg-off" aria-disabled="true">{next}<ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" /></span>
          )}
        </li>
      </ul>
    </nav>
  );
}

/** A long text with a "read more" fold. The text is in the page once; a <details> opens it. */
export function Fold({ text, more }: { text: string; more: string }) {
  if (!text) return null;
  if (text.length < 300) return <div className="cb-fold"><p dir="auto">{text}</p></div>;
  return (
    <div className="cb-fold">
      <details>
        <summary>
          <span className="cb-fold-text" dir="auto">{text}</span>
          <span className="cb-fold-label">{more}</span>
        </summary>
      </details>
    </div>
  );
}
