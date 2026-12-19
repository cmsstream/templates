import Link from "@/components/link";
import { facets, list, type Page, type Title } from "@/catalog";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { Container, Down, Empty, gridClass, Pager, TabLink } from "@/components/parts";
import { SeriesCard } from "@/components/series-card";
import { SortLinks } from "@/components/sort-links";
import { countryWord, href, statusWord } from "@/lib/ui";
import { myWords } from "@/lib/words";

export type DailySearch = { status?: string; country?: string; sort?: string; page?: string };
const SORTS = ["popular", "updated", "score"];
const STATUSES = ["RELEASING", "FINISHED", "HIATUS"];

export type DailyData = {
  statuses: string[]; countries: string[]; sorts: string[]; status: string; country: string; sort: string; page: number;
  result: Page<Title> | null;
};

/** The catalog has no weekday: the tabs come from the status and the country of the titles. */
export async function loadDaily(site: Site, q: DailySearch): Promise<DailyData> {
  const filters = await facets(site).catch(() => null);
  const statuses = STATUSES.filter((s) => !filters || filters.statuses.includes(s));
  const countries = filters?.countries ?? [];
  const sorts = SORTS.filter((s) => !filters || filters.sorts.includes(s));
  const status = statuses.includes(q.status ?? "") ? q.status! : statuses[0];
  const country = countries.includes(q.country ?? "") ? q.country! : "";
  const sort = sorts.includes(q.sort ?? "") ? q.sort! : sorts[0];
  const page = Math.max(1, Math.min(200, Number(q.page) || 1));
  const result = await list(site, { status, country: country || undefined, sort, page, perPage: 30 }).catch(() => null);
  return { statuses, countries, sorts, status, country, sort, page, result };
}

export function DailyView({ site, data }: { site: Site; data: DailyData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  const { statuses, countries, sorts, status, country, sort, page, result } = data;
  const base = { status, country, sort };
  return (
    <Container className="py-6 md:py-8">
      <h1 className="mb-4 text-3xl font-black tracking-tight md:text-4xl">{w.discover}</h1>
      <div className="flex overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="navigation" aria-label={t.status}>
        {statuses.map((s) => <TabLink key={s} href={href("/daily", { ...base, status: s, page: undefined })} on={s === status}>{statusWord(w, s)}</TabLink>)}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <nav aria-label={w.origin} className="flex flex-wrap gap-2">
          {["", ...countries].map((c) => (
            <Link key={c || "all"} href={href("/daily", { ...base, country: c, page: undefined })} scroll={false} aria-current={c === country ? "true" : undefined}
              className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-[var(--brand)] ${c === country ? "border-foreground bg-foreground text-background" : "border-border hover:bg-secondary"}`}>
              {c ? countryWord(w, c) : w.all}
            </Link>
          ))}
        </nav>
        <SortLinks path="/daily" params={base} sorts={sorts} current={sort} w={w} />
      </div>
      <div className="mt-6">
        {!result ? <Down t={t} retry={href("/daily", { ...base, page })} />
          : !result.items.length ? <Empty text={t.nothing} action={{ href: "/daily", label: t.reset }} />
          : <ul className={gridClass}>{result.items.map((x, i) => <li key={x.id} className="min-w-0"><SeriesCard title={x} eager={i < 6} author /></li>)}</ul>}
      </div>
      {result && <Pager path="/daily" params={base} page={page} hasNext={result.hasNext} t={t} w={w} />}
    </Container>
  );
}
