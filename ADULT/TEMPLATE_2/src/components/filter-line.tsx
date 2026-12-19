import { X } from "lucide-react";
import type { Facets } from "@/catalog/types";
import { hrefOf, type SearchState } from "@/lib/search-state";
import { sortWord } from "@/lib/sorts";
import type { MyWords } from "@/lib/words";
import type { Words } from "@/kit/text";
import { Dropdown } from "./dropdown";

/** The filter line above the grid: words with a small arrow. Only filters that the catalog supports. */
export function FilterLine({ base, state, facets, w, t, channelName, performerName }: {
  base: string; state: SearchState; facets: Facets; w: MyWords; t: Words; channelName?: string; performerName?: string;
}) {
  const has = (k: string) => (facets.supports as string[]).includes(k);
  const sorts = has("sort") ? facets.sorts : [];
  const current = state.sort || (state.q ? "relevant" : "newest");
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 16 }, (_, i) => thisYear - i);
  const chosen = state.tags.map((id) => facets.tags.find((x) => x.id === id)).filter((x) => !!x);
  const groups = new Map<string, typeof facets.tags>();
  for (const tag of facets.tags) groups.set(tag.group || w.tagGroupOther, [...(groups.get(tag.group || w.tagGroupOther) ?? []), tag]);
  const toggled = (id: string) => (state.tags.includes(id) ? state.tags.filter((x) => x !== id) : [...state.tags, id]);
  const filtered = !!(state.tags.length || state.year || state.channel || state.performer);
  const without = (patch: Partial<SearchState>) => hrefOf(base, { ...state, page: 1, ...patch });

  return (
    <div className="xv-filters" role="group" aria-label={w.filterLine}>
      {sorts.length > 0 && (
        <Dropdown label={w.sortBy} value={sortWord(w, current)}>
          <ul>
            {sorts.map((s) => (
              <li key={s}><a href={without({ sort: s })} aria-current={s === current ? "true" : undefined}>{sortWord(w, s)}</a></li>
            ))}
          </ul>
        </Dropdown>
      )}
      {has("year") && (
        <Dropdown label={t.year} value={state.year ? String(state.year) : w.anyYear}>
          <ul className="xv-cols">
            <li><a href={without({ year: null })} aria-current={!state.year ? "true" : undefined}>{w.anyYear}</a></li>
            {years.map((y) => <li key={y}><a href={without({ year: y })} aria-current={y === state.year ? "true" : undefined}>{y}</a></li>)}
          </ul>
        </Dropdown>
      )}
      {has("tags") && facets.tags.length > 0 && (
        <Dropdown wide label={w.tags} value={state.tags.length ? String(state.tags.length) : w.anyTag}>
          {[...groups].map(([group, list]) => (
            <section key={group}>
              <h3>{group}</h3>
              <ul className="xv-cols">
                {list.map((tag) => (
                  <li key={tag.id}><a href={without({ tags: toggled(tag.id) })} aria-current={state.tags.includes(tag.id) ? "true" : undefined} dir="auto">{tag.name}</a></li>
                ))}
              </ul>
            </section>
          ))}
          <a className="xv-all" href="/tags">{w.allTags}</a>
        </Dropdown>
      )}
      {chosen.map((tag) => (
        <a key={tag.id} className="xv-x" href={without({ tags: state.tags.filter((id) => id !== tag.id) })} title={t.reset}>
          {tag.name}<X size={12} aria-hidden /><span className="sr-only">{w.remove}</span>
        </a>
      ))}
      {state.channel && (
        <a className="xv-x" href={without({ channel: "" })}>{w.channel}: {channelName ?? state.channel}<X size={12} aria-hidden /><span className="sr-only">{w.remove}</span></a>
      )}
      {state.performer && (
        <a className="xv-x" href={without({ performer: "" })}>{w.performer}: {performerName ?? state.performer}<X size={12} aria-hidden /><span className="sr-only">{w.remove}</span></a>
      )}
      {filtered && <a className="xv-reset" href={hrefOf(base, { q: state.q, sort: state.sort })}>{t.reset}</a>}
    </div>
  );
}
