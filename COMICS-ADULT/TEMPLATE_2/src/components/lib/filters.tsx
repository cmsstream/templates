import { ArrowUpDown, Check, SlidersHorizontal, X } from "lucide-react";
import Link from "@/components/link";
import type { Publisher } from "@/catalog";
import type { Words } from "@/kit/text";
import { href, type ListParams } from "@/lib/params";
import type { MyWords } from "@/lib/words";
import { Menu } from "./menu";

export const sortLabel = (sort: string, t: Words, w: MyWords) =>
  ({ updated: t.sortRecentlyUpdated, newest: t.sortRecentlyAdded, az: t.sortNameAZ, za: w.sortNameZA, oldest: w.sortOldest } as Record<string, string>)[sort] ?? sort;

type Base = { path: string; current: ListParams; extra?: Record<string, string>; t: Words; w: MyWords };

/** The sort menu of the toolbar: plain links, so it works without JavaScript after the menu opens. */
export function SortMenu({ path, current, extra = {}, sorts, t, w }: Base & { sorts: string[] }) {
  return (
    <Menu label={w.sortBy} text={sortLabel(current.sort, t, w)} icon={<ArrowUpDown size={16} aria-hidden="true" />} className="lb-sort-menu">
      {sorts.map((sort) => (
        <Link
          key={sort} role="menuitemradio" aria-checked={sort === current.sort} className="lb-menu-item"
          href={href(path, { ...extra, q: current.q, maker: current.maker, per: current.per, sort })}
        >
          <Check size={16} aria-hidden="true" className={sort === current.sort ? "" : "lb-hidden"} />
          {sortLabel(sort, t, w)}
        </Link>
      ))}
    </Menu>
  );
}

/** The filter drawer from the right: a GET form in a popover (opens without JavaScript). */
export function FilterSheet({ path, current, extra = {}, sorts, publishers, text, t, w, activeCount }: Base & {
  sorts: string[]; publishers?: Publisher[]; text: boolean; activeCount: number;
}) {
  return (
    <>
      <button type="button" className="lb-btn" popoverTarget="filters" aria-label={t.filters}>
        <SlidersHorizontal size={16} aria-hidden="true" />
        <span className="lb-btn-text">{t.filters}</span>
        {activeCount > 0 && <span className="lb-badge" data-brand>{activeCount}</span>}
      </button>
      <aside id="filters" popover="auto" className="lb-sheet" aria-label={t.filterResults}>
        <form action={path} method="get">
          <header className="lb-sheet-head">
            <h2>{t.filterResults}</h2>
            <button type="button" className="lb-ib" popoverTarget="filters" popoverTargetAction="hide" aria-label={t.close}><X size={18} aria-hidden="true" /></button>
          </header>
          <div className="lb-sheet-body">
            {Object.entries(extra).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}
            <input type="hidden" name="per" value={current.per} />
            {text && (
              <label className="lb-label">{w.filterText}
                <input name="q" type="search" defaultValue={current.q} className="lb-input" autoComplete="off" maxLength={80} />
              </label>
            )}
            {publishers && publishers.length > 0 && (
              <fieldset className="lb-fieldset">
                <legend>{w.publisher}</legend>
                <label className="lb-radio"><input type="radio" name="maker" value="" defaultChecked={!current.maker} />{w.allPublishers}</label>
                {publishers.map((p) => (
                  <label key={p.id} className="lb-radio"><input type="radio" name="maker" value={p.id} defaultChecked={current.maker === p.id} />{p.name}</label>
                ))}
              </fieldset>
            )}
            <fieldset className="lb-fieldset">
              <legend>{t.sort}</legend>
              {sorts.map((sort) => (
                <label key={sort} className="lb-radio"><input type="radio" name="sort" value={sort} defaultChecked={sort === current.sort} />{sortLabel(sort, t, w)}</label>
              ))}
            </fieldset>
          </div>
          <footer className="lb-sheet-foot">
            <Link href={href(path, extra)} className="lb-btn">{t.reset}</Link>
            <button type="submit" className="lb-btn" data-primary>{w.apply}</button>
          </footer>
        </form>
      </aside>
    </>
  );
}

/** One chip for each active filter. A click on a chip removes that filter. */
export function Chips({ path, current, extra = {}, publisherName, defaultSort, t, w }: Base & { publisherName?: string; defaultSort: string }) {
  const keep = { ...extra, q: current.q, maker: current.maker, sort: current.sort === defaultSort ? "" : current.sort, per: current.per === 36 ? "" : current.per };
  const chips = [
    current.q && { key: "q", label: `“${current.q}”` },
    current.maker && publisherName && { key: "maker", label: publisherName },
    current.sort !== defaultSort && { key: "sort", label: sortLabel(current.sort, t, w) },
  ].filter(Boolean) as { key: string; label: string }[];
  if (!chips.length) return null;
  return (
    <div className="lb-chips" role="group" aria-label={w.activeFilters}>
      {chips.map((chip) => (
        <Link key={chip.key} href={href(path, { ...keep, [chip.key]: "" })} className="lb-chip" aria-label={`${w.removeFilter}: ${chip.label}`}>
          {chip.label}<X size={14} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}
