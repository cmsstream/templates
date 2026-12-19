// The videos with the filter column, the toolbar and the pages. Used by /videos and /search (type videos).
import { X } from "lucide-react";
import Link from "@/components/link";
import { FilterForm, TagPicker } from "./filter-form";
import { Pager } from "./pager";
import { Empty, Unavailable } from "./states";
import { VideoGrid } from "./video-card";
import { channel, facets, list, performer } from "@/catalog";
import type { Site } from "@/kit/cms";
import { count } from "@/lib/format";
import { PER_PAGE, SORTS, href, toQuery, withBrowse, type Browse } from "@/lib/params";
import { fill, textFor } from "@/lib/words";

const heading = "mb-2 text-xs font-extrabold uppercase tracking-wide text-muted-foreground";

/** The data of the videos list. Each part is caught alone: page is null when the catalog does not answer. */
export async function loadBrowser(site: Site, b: Browse) {
  const [page, fac, channelFound, performerFound] = await Promise.all([
    list(site, toQuery(b)).catch(() => null),
    facets(site).catch(() => null),
    b.channel ? channel(b.channel).catch(() => null) : null,
    b.performer ? performer(b.performer).catch(() => null) : null,
  ]);
  return { page, fac, channelFound, performerFound };
}
export type BrowserData = Awaited<ReturnType<typeof loadBrowser>>;

export function VideoBrowser({ site, base, b, data }: { site: Site; base: string; b: Browse; data: BrowserData }) {
  const t = textFor(site.language);
  const lang = site.language;
  const { page, fac, channelFound, performerFound } = data;
  const here = (patch: Record<string, string | number | string[] | null> = {}) => href(base, withBrowse(b, patch));
  if (!page) return <Unavailable t={t} retry={here()} />;

  const sorts = fac?.sorts ?? SORTS;
  const tags = fac?.tags ?? [];
  const sortOf = b.sort || (b.q ? "relevant" : "newest");
  const label: Record<string, string> = {
    newest: t.sortNewest, added: t.sortAdded, updated: t.sortUpdated, longest: t.sortLongest, shortest: t.sortShortest,
    oldest: t.sortOldest, relevant: t.sortRelevant,
  };
  const dateSorts = ["newest", "added", "updated", "oldest"].filter((s) => sorts.includes(s));
  const lengthSorts = ["longest", "shortest"].filter((s) => sorts.includes(s));
  const years = Array.from({ length: new Date().getFullYear() - 1989 }, (_, i) => new Date().getFullYear() - i);

  // Active filters, each with a link that removes it.
  const names = new Map(tags.map((x) => [x.id, x.name]));
  const chips = [
    ...b.tags.map((id) => ({ key: `t${id}`, text: names.get(id) ?? id, off: here({ tag: b.tags.filter((x) => x !== id), page: "" }) })),
    ...(b.year ? [{ key: "year", text: String(b.year), off: here({ year: "", page: "" }) }] : []),
    ...(b.channel ? [{ key: "channel", text: channelFound?.name ?? `${t.channelWord} ${b.channel}`, off: here({ channel: "", page: "" }) }] : []),
    ...(b.performer ? [{ key: "performer", text: performerFound?.name ?? b.performer, off: here({ performer: "", page: "" }) }] : []),
  ];

  // "Related tags": the tags of the videos on this page that are known in the catalog, the most frequent first.
  const ids = new Map(tags.map((x) => [x.name.toLowerCase(), x]));
  const seen = new Map<string, { id: string; name: string; n: number }>();
  for (const item of page.items) {
    for (const name of item.tags) {
      const known = ids.get(name.toLowerCase());
      if (!known || b.tags.includes(known.id)) continue;
      seen.set(known.id, { id: known.id, name: known.name, n: (seen.get(known.id)?.n ?? 0) + 1 });
    }
  }
  const related = [...seen.values()].sort((x, y) => y.n - x.n).slice(0, 14);

  const reset = href(base, { q: b.q });
  return (
    <div className="grid gap-4 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-5">
      <aside aria-label={t.filters} className="min-w-0 lg:sticky lg:top-[7.5rem] lg:max-h-[calc(100dvh-8.5rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pe-1">
        <FilterForm action={base} active={chips.length + (b.sort ? 1 : 0)}>
          {b.q && <input type="hidden" name="q" value={b.q} />}
          {b.channel && <input type="hidden" name="channel" value={b.channel} />}
          {b.performer && <input type="hidden" name="performer" value={b.performer} />}
          <fieldset className="min-w-0">
            <legend className={heading}>{t.sort}</legend>
            <div className="grid gap-0.5">
              {b.q && sorts.includes("relevant") && <Radio value="relevant" on={sortOf === "relevant"} text={label.relevant} />}
              {dateSorts.length > 0 && <p className="mt-1.5 px-2 text-[11px] font-bold uppercase text-muted-foreground">{t.sortGroupDate}</p>}
              {dateSorts.map((s) => <Radio key={s} value={s} on={sortOf === s} text={label[s]} />)}
              {lengthSorts.length > 0 && <p className="mt-1.5 px-2 text-[11px] font-bold uppercase text-muted-foreground">{t.sortGroupLength}</p>}
              {lengthSorts.map((s) => <Radio key={s} value={s} on={sortOf === s} text={label[s]} />)}
            </div>
          </fieldset>
          <div>
            <label htmlFor="f-year" className={`${heading} block`}>{t.year}</label>
            <select id="f-year" name="year" defaultValue={b.year ?? ""} data-auto className="h-10 w-full rounded-[var(--r)] border border-border bg-background px-2.5 text-sm focus:border-[var(--brand)] focus:outline-none">
              <option value="">{t.anyYear}</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          {tags.length > 0 && (
            <fieldset className="min-w-0">
              <legend className={heading}>{t.categories}</legend>
              <TagPicker tags={tags} selected={b.tags} />
            </fieldset>
          )}
          <div className="flex gap-2">
            <button type="submit" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[var(--r)] bg-primary px-4 text-sm font-bold text-primary-foreground md:min-h-10">{t.apply}</button>
            <Link href={reset} className="inline-flex min-h-11 items-center justify-center rounded-[var(--r)] border border-border bg-secondary px-4 text-sm font-semibold hover:bg-card md:min-h-10">{t.reset}</Link>
          </div>
        </FilterForm>
      </aside>

      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="text-sm font-semibold text-muted-foreground" aria-live="polite">
            {page.total !== null ? fill(t.resultsCount, { n: count(page.total, lang) }) : fill(t.pageNumber, { n: page.page })}
            {b.sort && <span> · {label[b.sort]}</span>}
          </p>
          {chips.length > 0 && (
            <ul aria-label={t.activeFilters} className="flex flex-wrap gap-1.5">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <Link href={chip.off} aria-label={`${t.removeFilter}: ${chip.text}`} className="inline-flex min-h-8 items-center gap-1 rounded-full bg-primary ps-3 pe-2 text-xs font-bold text-primary-foreground">
                    {chip.text}<X className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        {related.length > 0 && (
          <div className="mb-3 flex flex-col items-start gap-1 sm:flex-row sm:gap-2">
            <span className="mt-1.5 shrink-0 text-xs font-extrabold uppercase tracking-wide text-muted-foreground">{t.relatedTags}</span>
            <ul className="flex min-w-0 flex-wrap gap-1.5">
              {related.map((tag) => (
                <li key={tag.id}>
                  <Link href={here({ tag: [...b.tags, tag.id], page: "" })} className="inline-flex min-h-8 items-center rounded-full border border-border bg-secondary px-3 text-xs font-semibold hover:border-[var(--brand)]" dir="auto">{tag.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {page.items.length === 0 ? (
          <Empty t={t} reset={reset} />
        ) : (
          <>
            <VideoGrid items={page.items} t={t} lang={lang} eagerFirst={5} />
            <Pager page={page.page} total={page.total} hasNext={page.hasNext} perPage={PER_PAGE} link={(n) => here({ page: n > 1 ? n : "" })} t={t} lang={lang} />
          </>
        )}
      </div>
    </div>
  );
}

function Radio({ value, on, text }: { value: string; on: boolean; text: string }) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-sm px-2 text-sm hover:bg-secondary">
      <input type="radio" name="sort" value={value} defaultChecked={on} data-auto className="size-4 accent-[var(--brand)]" />
      {text}
    </label>
  );
}
