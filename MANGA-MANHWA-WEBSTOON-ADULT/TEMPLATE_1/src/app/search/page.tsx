import type { Metadata } from "next";
import Link from "next/link";
import { X } from "lucide-react";
import { facets, list, pathOf } from "@/catalog";
import { CoverWall } from "@/components/cover-wall";
import { Pager } from "@/components/pager";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { searchHref } from "@/lib/format";
import { join, parse, SORT_BUTTONS, sortOf, understand, withField, without, format } from "@/lib/query-language";
import { fill, myWords } from "@/lib/words";

type Props = { searchParams: Promise<{ q?: string; page?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q = "" } = await searchParams;
  const w = myWords((await getSite()).language);
  return { title: q.trim() ? `${w.searchTitle}: ${q.trim().slice(0, 60)}` : w.searchTitle, robots: { index: false } };
}

export default async function Search({ searchParams }: Props) {
  const { q = "", page: pageText = "1" } = await searchParams;
  const site = await getSite();
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const page = Math.min(500, Math.max(1, Math.floor(Number(pageText)) || 1));
  const filters = await facets(site).catch(() => null);
  const { terms, query } = understand(parse(q), filters);
  const result = filters ? await list(site, { ...query, page, perPage: 25 }).catch(() => null) : null;
  const active = sortOf(terms);
  const sortLabel = { recent: w.sortRecent, popular: w.sortPopular, top: w.sortTop };
  const usable = filters ? SORT_BUTTONS.filter((b) => filters.sorts.includes(b.sort)) : [];

  return (
    <div className="wrap py-4">
      <h1 className="mb-3 text-lg font-bold">{w.searchTitle}</h1>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {terms.length > 0 && (
          <ul className="m-0 flex w-full min-w-0 list-none flex-wrap gap-1.5 p-0 sm:w-auto sm:flex-1" aria-label={w.searchTitle}>
            {terms.map((term, i) => {
              const text = format(term);
              return (
                <li key={`${i}-${text}`} className="min-w-0 max-w-full">
                  <span className={`pill max-w-full ${term.ok ? "" : "pill-bad"}`} title={term.ok ? undefined : w.notUnderstood}>
                    <span className="min-w-0 truncate" dir="auto">{text}</span>
                    <Link href={searchHref(join(without(terms, i)))} className="pill-x" aria-label={fill(w.removePart, { x: text })} title={fill(w.removePart, { x: text })}>
                      <X size={14} aria-hidden="true" />
                    </Link>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {usable.length > 0 && (
          <div className="joined sm:ms-auto" role="group" aria-label={t.sort}>
            {usable.map((b) => (
              <Link key={b.word} href={searchHref(join(withField(terms, "sort", b.word)))} aria-current={active === b.sort ? "true" : undefined}>
                {sortLabel[b.word]}
              </Link>
            ))}
          </div>
        )}
      </div>
      <p className="mt-2 text-sm"><Link href="/info" className="link-quiet inline-flex min-h-8 items-center underline underline-offset-2">{w.helpTitle}</Link></p>

      <div className="mt-4">
        {!result ? (
          <div className="py-10 text-center">
            <p className="text-muted-foreground">{t.noCatalog}</p>
            <Link href={searchHref(q, page)} className="btn mt-4">{t.retry}</Link>
          </div>
        ) : result.items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-semibold">{w.noResults}</p>
            <p className="mt-1 text-muted-foreground">{w.noResultsHelp}</p>
          </div>
        ) : (
          <>
            <CoverWall titles={result.items} language={site.language} path={pathOf} firstRow={5} />
            <Pager page={result.page} hasNext={result.hasNext} href={(n) => searchHref(q, n)}
              labels={{ nav: w.pageNav, first: w.firstPage, prev: t.previous, next: t.next, page: (n) => fill(w.pageN, { n }) }} />
          </>
        )}
      </div>
    </div>
  );
}
