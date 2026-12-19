import Link from "@/components/link";
import { pathOf, type Title } from "@/catalog";
import { fmtDate, fmtNumber } from "@/lib/cf";
import type { MyWords } from "@/lib/words";
import { Pic } from "./pic";

export type RowMode = "detailed" | "banners" | "text";

type Props = { title: Title; mode: RowMode; w: MyWords; language: string; anchor?: string; eager?: boolean };

function Meta({ title, w, language }: { title: Title; w: MyWords; language: string }) {
  const updated = fmtDate(language, title.date);
  return (
    <ul className="cf-meta">
      {title.maker && <li><Link href={`/publisher/${title.maker.id}`} dir="auto">{title.maker.name}</Link></li>}
      {title.count !== null && <li>{fmtNumber(language, title.count)} {w.issuesWord.toLowerCase()}</li>}
      {title.year && <li>{w.startYear} {title.year}</li>}
      {updated && <li>{w.lastUpdate} {updated}</li>}
    </ul>
  );
}

/** One series of the directory, in three shapes: wide row, small banner, text line. */
export function SeriesRow({ title, mode, w, language, anchor, eager }: Props) {
  const to = pathOf(title);
  if (mode === "text") {
    return (
      <li id={anchor} className="cf-textrow">
        <Link href={to} title={title.name} className="cf-link-strong" dir="auto">{title.name}</Link>
        <Meta title={title} w={w} language={language} />
      </li>
    );
  }
  if (mode === "banners") {
    return (
      <li id={anchor} className="cf-banner">
        <Link href={to} title={title.name} className="cf-banner-pic">
          <Pic src={title.banner || title.cover} alt={title.name} ratio="5 / 2" width={500} height={200} eager={eager} />
        </Link>
        <h2><Link href={to} title={title.name} dir="auto">{title.name}</Link></h2>
        {title.maker && <p className="cf-muted" dir="auto">{title.maker.name}</p>}
      </li>
    );
  }
  return (
    <li id={anchor} className="cf-row cf-panel">
      <Link href={to} className="cf-row-pic" tabIndex={-1} aria-label={title.name}>
        <Pic src={title.banner || title.cover} alt="" ratio="2 / 1" width={400} height={200} eager={eager} />
      </Link>
      <div className="cf-row-body">
        <h2><Link href={to} title={title.name} dir="auto">{title.name}</Link></h2>
        <Meta title={title} w={w} language={language} />
        {title.text && <p className="cf-clamp-3" dir="auto">{title.text}</p>}
      </div>
    </li>
  );
}
