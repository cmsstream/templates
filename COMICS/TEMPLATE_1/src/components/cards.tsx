// Server-safe building blocks of the pages. They hold no state: the pages give them words and data.
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "@/components/link";
import { pathOf, type Character, type Publisher, type Title, type Unit } from "@/catalog";
import { Cover } from "@/components/cover";
import { dateText, numberText, searchOf } from "@/lib/format";
import { fill, type MyWords } from "@/lib/words";

type Issue = Unit & { series: { id: string; name: string } };

export function SectionHead({ title, href, more, level = 2 }: { title: string; href?: string; more?: string; level?: 2 | 3 }) {
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <div className="cx-sechead">
      <Tag className="cx-head">{title}</Tag>
      {href && more && (
        <Link href={href} className="cx-more">{more}<ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" /></Link>
      )}
    </div>
  );
}

/** An issue with its real cover shape (2:3), the number on an angled tag and the date. */
export function IssueCard({ issue, language, w, seriesId, showSeries = true, showDate = true }: {
  issue: Issue | (Unit & { series?: undefined }); language: string; w: MyWords; seriesId?: string; showSeries?: boolean; showDate?: boolean;
}) {
  const sid = issue.series?.id ?? seriesId ?? "";
  const seriesName = issue.series?.name ?? "";
  const label = fill(w.issueNo, { n: issue.number });
  const alt = [seriesName, issue.number ? `#${issue.number}` : "", issue.name].filter(Boolean).join(" ");
  return (
    <Link href={`/title/${sid}/${issue.id}`} className="cx-issue" title={alt || label}>
      <div className="cx-issue-art">
        <Cover src={issue.image} alt={alt || label} />
        {issue.number && <span className="cx-issue-no">#{issue.number}</span>}
      </div>
      {showSeries && seriesName ? <p className="cx-issue-name cx-clamp-2">{seriesName}</p>
        : <p className="cx-issue-name cx-clamp-2">{issue.name || label}</p>}
      {showDate && issue.date && <p className="cx-issue-date">{dateText(issue.date, language)}</p>}
    </Link>
  );
}

export function SeriesCard({ title, language, w }: { title: Title; language: string; w: MyWords }) {
  const meta = [title.year ? String(title.year) : "", title.count ? fill(w.issueCount, { n: numberText(title.count, language) }) : ""].filter(Boolean).join(" · ");
  return (
    <Link href={pathOf(title)} className="cx-issue" title={title.name}>
      <div className="cx-issue-art"><Cover src={title.cover} alt={title.name} /></div>
      <p className="cx-issue-name cx-clamp-2" dir="auto">{title.name}</p>
      {meta && <p className="cx-series-meta">{meta}</p>}
      {title.maker && <p className="cx-series-meta cx-clamp-1" dir="auto">{title.maker.name}</p>}
    </Link>
  );
}

/** A wide row of a search result: small cover, title, publisher, years and a short text. */
export function SeriesRow({ title, language, w }: { title: Title; language: string; w: MyWords }) {
  const meta = [title.maker?.name ?? "", title.year ? w.sinceYear.replace("{n}", String(title.year)) : "",
    title.count ? fill(w.issueCount, { n: numberText(title.count, language) }) : ""].filter(Boolean);
  return (
    <li className="cx-row-wrap">
      <div className="cx-row">
        <Cover src={title.cover} alt="" width={112} height={168} />
        <div className="min-w-0 flex flex-col gap-1.5 justify-center">
          <h3 className="cx-display cx-clamp-2"><Link href={pathOf(title)} title={title.name} dir="auto">{title.name}</Link></h3>
          {meta.length > 0 && <p className="cx-series-meta">{meta.join(" · ")}</p>}
          {title.text && <p className="cx-clamp-2 cx-muted m-0 text-sm sm:cx-clamp-3" dir="auto">{title.text}</p>}
        </div>
      </div>
    </li>
  );
}

/** A tall portrait. The name sits on an angled plate that lifts on hover. A character has no page: it opens the search. */
export function CharacterCard({ c, w, language }: { c: Pick<Character, "name" | "image" | "maker" | "count">; w: MyWords; language: string }) {
  const note = c.count > 0 ? fill(w.appearances, { n: numberText(c.count, language) }) : c.maker;
  return (
    <Link href={searchOf(c.name)} className="cx-char" title={c.name}>
      <Cover src={c.image} alt="" ratio="3 / 4.3" width={300} height={430} />
      <span className="cx-plate"><b className="cx-clamp-2" dir="auto">{c.name}</b>{note && <small className="cx-clamp-1">{note}</small>}</span>
    </Link>
  );
}

export function PublisherTile({ p }: { p: Publisher }) {
  return (
    <Link href={`/publishers/${p.id}`} className="cx-pub" title={p.name}>
      {p.image ? <img src={p.image} alt="" width={160} height={72} loading="lazy" decoding="async" /> : null}
      <b className="cx-clamp-2" dir="auto">{p.name}</b>
    </Link>
  );
}

export function Pager({ page, hasNext, hrefFor, previous, next, total }: {
  page: number; hasNext: boolean; hrefFor: (page: number) => string; previous: string; next: string; total?: number | null;
}) {
  if (page <= 1 && !hasNext) return null;
  return (
    <nav className="cx-pager" aria-label={`${previous} / ${next}`}>
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className="cx-btn cx-btn-ghost"><ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" />{previous}</Link>
      ) : <span aria-hidden="true" />}
      <span aria-current="page">{page}{total ? ` / ${total}` : ""}</span>
      {hasNext ? (
        <Link href={hrefFor(page + 1)} rel="next" className="cx-btn">{next}<ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" /></Link>
      ) : <span aria-hidden="true" />}
    </nav>
  );
}

export function Empty({ text, link, label }: { text: string; link?: string; label?: string }) {
  return (
    <div className="cx-empty" role="status">
      <p className="m-0 text-lg" dir="auto">{text}</p>
      {link && label && <Link href={link} className="cx-btn">{label}</Link>}
    </div>
  );
}

/** The dark band at the top of the browse pages: one h1 with a short text and optional controls below. */
export function PageBand({ kicker, title, text, children }: { kicker?: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <section className="cx-dark cx-cut-b" aria-labelledby="page-title">
      <div className="cx-wrap cx-series-head">
        {kicker && <span className="cx-kicker"><span>{kicker}</span></span>}
        <h1 id="page-title" className="cx-display mt-3 mb-2" style={{ fontSize: "clamp(2.4rem, 7vw, 4.8rem)", overflowWrap: "anywhere" }} dir="auto">{title}</h1>
        {text && <p className="cx-muted m-0 max-w-xl" dir="auto">{text}</p>}
        {children && <div className="mt-5 pb-2">{children}</div>}
      </div>
    </section>
  );
}
