import { BookOpen } from "lucide-react";
import Link from "@/components/link";
import type { Title, Unit } from "@/catalog";
import type { MyWords } from "@/lib/words";
import { fill, href as link } from "@/lib/params";
import { CardMenu } from "./card-menu";
import { Cover } from "./media";

const reportOf = (catalog: string, id: string) => link("/report", { title: id, catalog });

/** A series poster: cover, corner tab with the number of issues, two-line title, a muted line with the year. */
export function PosterCard({ title, w, eager = false }: { title: Title; w: MyWords; eager?: boolean }) {
  const open = `/title/${title.id}`;
  return (
    <article className="lb-card">
      <div className="lb-cover">
        <Link href={open} tabIndex={-1} aria-hidden="true" className="lb-cover-link">
          <Cover src={title.cover} alt={title.name} eager={eager} />
        </Link>
        {typeof title.count === "number" && title.count > 0 && <span className="lb-tab" title={`${w.issues}: ${title.count}`}>{title.count}</span>}
        <div className="lb-over kit-on-media">
          <Link href={`${open}?read=first`} className="lb-read"><BookOpen size={18} aria-hidden="true" />{w.read}</Link>
        </div>
        <CardMenu w={w} href={open} reportHref={reportOf(title.catalog, title.catalogId)} item={{ id: title.id, title: title.name, poster: title.cover }} />
      </div>
      <h3 className="lb-title"><Link href={open} title={title.name} dir="auto">{title.name}</Link></h3>
      <p className="lb-sub">{[title.year, title.maker?.name].filter(Boolean).join(" · ")}</p>
    </article>
  );
}

type SeriesRef = { id: string; name: string; catalog: string; catalogId: string };

/** An issue poster: the number is in the corner tab. */
export function IssueCard({ unit, series, w, date, eager = false, showSeries = true }: {
  unit: Unit; series: SeriesRef; w: MyWords; date: string; eager?: boolean; showSeries?: boolean;
}) {
  const open = `/title/${series.id}/${unit.id}`;
  const name = showSeries ? series.name : unit.name || fill(w.issueNumber, { n: unit.number });
  const sub = [showSeries ? `#${unit.number}` : "", date].filter(Boolean).join(" · ");
  return (
    <article className="lb-card">
      <div className="lb-cover">
        <Link href={open} tabIndex={-1} aria-hidden="true" className="lb-cover-link">
          <Cover src={unit.image} alt={name} eager={eager} />
        </Link>
        {unit.number && <span className="lb-tab">#{unit.number}</span>}
        <div className="lb-over kit-on-media">
          <Link href={`${open}?read=1`} className="lb-read"><BookOpen size={18} aria-hidden="true" />{w.read}</Link>
        </div>
        <CardMenu w={w} href={open} reportHref={reportOf(series.catalog, series.catalogId)} item={{ id: series.id, title: series.name, poster: unit.image }} />
      </div>
      <h3 className="lb-title"><Link href={open} title={name}>{name}</Link></h3>
      <p className="lb-sub">{sub}</p>
    </article>
  );
}
