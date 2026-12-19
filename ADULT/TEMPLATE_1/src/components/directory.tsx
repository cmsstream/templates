// Channels and performers as a grid, with an optional search field and letter index. Used by /channels, /performers and /search.
import Link from "@/components/link";
import { ChannelCard, PerformerCard } from "./cards";
import { Pager } from "./pager";
import { ScrollRow } from "./scroll-row";
import { Empty, Unavailable } from "./states";
import { channels, performers } from "@/catalog";
import { LETTERS, count } from "@/lib/format";
import { href } from "@/lib/params";
import { fill, textFor } from "@/lib/words";

type Kind = "channels" | "performers";

/** The list of channels or performers. null: the catalog does not answer. */
export const loadDirectory = (kind: Kind, q: string, page: number, letter: string) =>
  (kind === "channels" ? channels(q, page, letter) : performers(q, page, letter)).catch(() => null);
export type DirectoryData = Awaited<ReturnType<typeof loadDirectory>>;

export function Directory({ kind, language, base, q, letter, page, keep = {}, tools = false, found }: {
  kind: Kind; language: string; base: string; q: string; letter: string; page: number; keep?: Record<string, string>; tools?: boolean;
  found: DirectoryData;
}) {
  const t = textFor(language);
  const link = (patch: Record<string, string | number>) => href(base, { ...keep, q, letter, ...patch });
  const chip = "inline-flex min-h-9 min-w-9 items-center justify-center rounded-full border border-border px-2.5 text-xs font-bold hover:border-[var(--brand)]";
  return (
    <div>
      {tools && (
        <div className="mb-4 grid grid-cols-[minmax(0,1fr)] gap-3">
          <form action={base} role="search" className="flex h-11 max-w-xl overflow-hidden rounded-[var(--r)] border border-border bg-background focus-within:border-[var(--brand)]">
            {letter && <input type="hidden" name="letter" value={letter} />}
            <input
              type="search" name="q" defaultValue={q} maxLength={100} aria-label={kind === "channels" ? t.searchChannels : t.searchPerformers}
              placeholder={kind === "channels" ? t.searchChannels : t.searchPerformers}
              className="min-w-0 flex-1 bg-transparent px-3 text-sm placeholder:text-muted-foreground focus:outline-none"
            />
            <button type="submit" className="bg-primary px-4 text-sm font-bold text-primary-foreground">{t.find}</button>
          </form>
          <nav aria-label={t.jumpToLetter}>
            <ScrollRow listClass="gap-1.5">
              <li className="shrink-0"><Link href={link({ letter: "" })} aria-current={!letter ? "page" : undefined} className={`${chip} ${!letter ? "!border-transparent bg-primary text-primary-foreground" : "bg-secondary"}`}>{t.allLetters}</Link></li>
              {LETTERS.map((l) => (
                <li key={l} className="shrink-0">
                  <Link href={link({ letter: l })} aria-current={letter === l ? "page" : undefined} className={`${chip} ${letter === l ? "!border-transparent bg-primary text-primary-foreground" : "bg-secondary"}`}>{l}</Link>
                </li>
              ))}
            </ScrollRow>
          </nav>
        </div>
      )}
      {!found ? (
        <Unavailable t={t} retry={link({ page })} />
      ) : found.items.length === 0 ? (
        <Empty t={t} reset={base} />
      ) : (
        <>
          {found.total !== null && <p className="mb-3 text-sm font-semibold text-muted-foreground">{fill(t.resultsCount, { n: count(found.total, language) })}</p>}
          <ul className={`grid gap-x-3 gap-y-4 ${kind === "channels" ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8" : "grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-10"}`}>
            {found.items.map((item) => (
              <li key={item.id} className="min-w-0">{kind === "channels" ? <ChannelCard channel={item} /> : <PerformerCard performer={item} />}</li>
            ))}
          </ul>
          <Pager page={found.page} total={found.total} hasNext={found.hasNext} perPage={48} link={(n) => link({ page: n > 1 ? n : "" })} t={t} lang={language} />
        </>
      )}
    </div>
  );
}
