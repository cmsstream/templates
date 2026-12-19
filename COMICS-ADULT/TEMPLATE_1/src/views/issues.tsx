import Link from "@/components/link";
import { newIssues } from "@/catalog";
import { Pager } from "@/components/cf/pager";
import { Pic } from "@/components/cf/pic";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { fmtDate, fmtMonth, issueNumber } from "@/lib/cf";
import { myWords } from "@/lib/words";

const PER_PAGE = 40;

export type IssuesParams = { page?: string };

export async function loadIssues(_site: Site, params: IssuesParams) {
  const page = Math.max(1, Number(params.page) || 1);
  return { page, items: await newIssues(page, PER_PAGE).catch(() => null) };
}
export type IssuesData = Awaited<ReturnType<typeof loadIssues>>;

export function IssuesView({ site, data }: { site: Site; data: IssuesData }) {
  const t = wordsFor(site.language), w = myWords(site.language), lang = site.language;
  const { page, items } = data;
  const groups: { month: string; items: NonNullable<typeof items> }[] = [];
  for (const i of items ?? []) {
    const month = fmtMonth(lang, i.date) || w.undated;
    const last = groups[groups.length - 1];
    if (last?.month === month) last.items.push(i);
    else groups.push({ month, items: [i] });
  }
  return (
    <div className="cf-stack">
      <header className="cf-pagehead"><h1>{w.newIssues}</h1><p className="cf-bubble">{w.issuesHelp}</p></header>
      {!items ? (
        <div className="cf-panel cf-bubble cf-empty" role="status"><p>{t.noCatalog}</p><Link className="cf-btn" href={page > 1 ? `/issues?page=${page}` : "/issues"}>{t.retry}</Link></div>
      ) : items.length === 0 ? (
        <div className="cf-panel cf-bubble cf-empty" role="status"><p>{w.noIssues}</p></div>
      ) : (
        <div className="cf-timeline">
          {groups.map((g, gi) => (
            <section key={`${g.month}-${gi}`} className="cf-month" aria-labelledby={`m-${gi}`}>
              <h2 id={`m-${gi}`} className="cf-bubble cf-bubble-sm">{g.month}</h2>
              <ul>
                {g.items.map((i) => (
                  <li key={i.id} className="cf-panel cf-event">
                    <Link href={`/title/${i.series.id}/${i.id}`} className="cf-event-pic" tabIndex={-1} aria-label={i.series.name}>
                      <Pic src={i.image} alt="" ratio="3 / 4" width={60} height={80} />
                    </Link>
                    <div className="min-w-0">
                      <time dateTime={i.date} className="cf-muted">{fmtDate(lang, i.date) || w.undated}</time>
                      <p className="cf-clamp-2"><Link href={`/title/${i.series.id}`} className="cf-link-strong" title={i.series.name} dir="auto">{i.series.name}</Link></p>
                      <p className="cf-clamp-2"><Link href={`/title/${i.series.id}/${i.id}`} title={i.name}>{issueNumber(i.number)}{i.name ? ` · ${i.name}` : ""}</Link></p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      <Pager base="/issues" params={{}} page={page} hasNext={(items?.length ?? 0) >= PER_PAGE} t={t} w={w} />
    </div>
  );
}
