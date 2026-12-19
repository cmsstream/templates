// The results block: view switch, the list in the chosen view, and the previous/next links. Used by /search, /latest, /new.
import Link from "@/components/link";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Rows3, SearchX } from "lucide-react";
import type { Page, Title } from "@/catalog/types";
import type { Words } from "@/kit/text";
import { hrefOf, type SearchState, type View } from "@/lib/search-query";
import { fill, type MyWords } from "@/lib/words";
import { CatalogNotice } from "./notice";
import { ResultList } from "./title-views";

export function Results({ base, state, page, language, t, w, clearHref }:
  { base: string; state: SearchState; page: Page<Title> | null; language: string; t: Words; w: MyWords; clearHref?: string }) {
  const views: { v: View; label: string; icon: React.ReactNode }[] = [
    { v: "list", label: w.viewList, icon: <List size={15} /> }, { v: "compact", label: w.viewCompact, icon: <Rows3 size={15} /> },
    { v: "grid", label: w.viewGrid, icon: <LayoutGrid size={15} /> },
  ];
  return (
    <section aria-label={t.results}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">{state.q ? `${t.results} “${state.q}” · ` : ""}{fill(w.pageN, state.page)}</p>
        <div className="flex gap-1" role="group" aria-label={w.view}>
          {views.map(({ v, label, icon }) => (
            <Link key={v} href={hrefOf(base, state, { view: v, page: state.page })} className="dex-btn !min-h-9 !w-9 !p-0" aria-current={state.view === v ? "true" : undefined}
              aria-label={label} title={label} scroll={false}>{icon}</Link>
          ))}
        </div>
      </div>
      {!page ? <CatalogNotice t={t} href={hrefOf(base, state)} /> : !page.items.length ? (
        <div className="dex-card flex flex-col items-start gap-2 p-5" role="status">
          <SearchX size={20} aria-hidden="true" className="text-muted-foreground" />
          <p className="text-sm font-semibold">{t.nothing}</p>
          <p className="text-xs text-muted-foreground">{w.noResultsHelp}</p>
          {clearHref && <Link href={clearHref} className="dex-btn">{w.clearFilters}</Link>}
        </div>
      ) : (
        <ResultList items={page.items} view={state.view} language={language} t={t} w={w} />
      )}
      {page && (state.page > 1 || page.hasNext) && (
        <nav className="mt-4 flex items-center justify-center gap-2" aria-label={fill(w.pageN, state.page)}>
          {state.page > 1 ? (
            <Link href={hrefOf(base, state, { page: state.page - 1 })} className="dex-btn" rel="prev"><ChevronLeft size={14} className="rtl:rotate-180" />{t.previous}</Link>
          ) : <span />}
          <span className="px-2 text-xs tabular-nums text-muted-foreground">{fill(w.pageN, state.page)}</span>
          {page.hasNext ? (
            <Link href={hrefOf(base, state, { page: state.page + 1 })} className="dex-btn" rel="next">{t.next}<ChevronRight size={14} className="rtl:rotate-180" /></Link>
          ) : <span />}
        </nav>
      )}
    </section>
  );
}
