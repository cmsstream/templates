import type { Metadata } from "next";
import { Empty, IssueCard, Pager } from "@/components/cards";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { dayParts, href, pageOf } from "@/lib/format";
import { visibleIssues } from "@/lib/issues";
import { myWords } from "@/lib/words";

const PER = 24;

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).newComics };
}

/** New issues by date, newest day first. Page 1 is the latest; "earlier" goes to the next page. */
export default async function NewComics({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language), language = site.language;
  const page = pageOf((await searchParams).page);
  const issues = await visibleIssues(site, page, PER).catch(() => null);

  const days = new Map<string, NonNullable<typeof issues>>();
  for (const i of issues ?? []) days.set(i.date || "", [...(days.get(i.date || "") ?? []), i]);
  const hrefFor = (n: number) => href("/comics", { page: n > 1 ? n : undefined });

  return (
    <>
      <section className="cx-dark cx-cut-b" aria-labelledby="comics-title">
        <div className="cx-wrap cx-series-head">
          <span className="cx-kicker"><span>{w.justReleased}</span></span>
          <h1 id="comics-title" className="cx-display mt-3 mb-2" style={{ fontSize: "clamp(2.4rem, 7vw, 4.8rem)" }}>{w.newComics}</h1>
          <p className="cx-muted m-0 max-w-xl pb-6">{w.menuNewDesc}</p>
        </div>
      </section>
      <div className="cx-wrap cx-section">
        {!issues ? <Empty text={t.noCatalog} link={hrefFor(page)} label={t.retry} />
          : issues.length === 0 ? <Empty text={t.nothing} link="/comics" label={w.newComics} />
          : [...days].map(([date, items]) => {
            const parts = dayParts(date, language);
            return (
              <section key={date} className="cx-day" aria-label={parts ? `${parts.weekday} ${parts.day} ${parts.month}` : undefined}>
                <h2 className="cx-date m-0">
                  {parts ? <><b>{parts.day}</b><span>{parts.month}<br />{parts.weekday} · {parts.year}</span></> : <span>—</span>}
                </h2>
                <ul className="cx-grid">{items.map((i) => <li key={i.id}><IssueCard issue={i} language={language} w={w} showDate={false} /></li>)}</ul>
              </section>
            );
          })}
        <Pager page={page} hasNext={(issues?.length ?? 0) >= PER - 6} hrefFor={hrefFor} previous={w.later} next={w.earlier} />
      </div>
    </>
  );
}
