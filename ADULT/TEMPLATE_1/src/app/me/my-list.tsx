"use client";
import { Trash2, X } from "lucide-react";
import Link from "@/components/link";
import { Thumb } from "@/components/thumb";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";
import { useT } from "@/lib/use-t";

type Entry = { id: string; title: string; poster: string };

function Grid({ items, href, onRemove, removeLabel }: { items: Entry[]; href: (id: string) => string; onRemove?: (item: Entry) => void; removeLabel: string }) {
  return (
    <ul className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <article className="group/card relative">
            <Link href={href(item.id)} tabIndex={-1} aria-hidden="true" aria-label={item.title} className="block overflow-hidden rounded-[var(--r)] bg-secondary">
              <Thumb src={item.poster} seed={item.title} />
            </Link>
            {onRemove && (
              <button
                type="button" onClick={() => onRemove(item)} aria-label={`${removeLabel}: ${item.title}`} title={removeLabel}
                className="kit-on-media absolute end-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-black/75 text-white hover:bg-black pointer-coarse:size-11"
              ><X className="size-4" aria-hidden="true" /></button>
            )}
            <h3 className="mt-1.5 text-[13px] font-bold leading-snug">
              <Link href={href(item.id)} title={item.title} className="line-clamp-2 break-words hover:text-[var(--brand)] hover:underline" dir="auto">{item.title}</Link>
            </h3>
          </article>
        </li>
      ))}
    </ul>
  );
}

const clearButton = "inline-flex min-h-10 items-center gap-1.5 rounded-[var(--r)] border border-border bg-secondary px-3 text-sm font-semibold hover:bg-card";

/** Favorites and history stay in this browser. Remove one, or clear all. */
export function MyList() {
  const { t } = useT();
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <div>
        <h1 className="text-xl font-extrabold md:text-2xl">{t.account}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t.localNote}</p>
      </div>
      <section aria-labelledby="fav-h">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="fav-h" className="flex items-center gap-2 text-base font-extrabold md:text-lg">
            <span className="h-5 w-1 rounded-full bg-[var(--brand)]" aria-hidden="true" />{t.savedTitles}
            <span className="text-sm font-semibold text-muted-foreground">{favorites.length}</span>
          </h2>
          {favorites.length > 0 && (
            <button type="button" className={clearButton} onClick={() => favorites.forEach((f) => toggle({ id: f.id, title: f.title, poster: f.poster }))}>
              <Trash2 className="size-4" aria-hidden="true" />{t.clearAll}
            </button>
          )}
        </div>
        {favorites.length === 0 ? (
          <p className="rounded-[var(--r)] border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">{t.emptySaved}</p>
        ) : (
          <Grid items={favorites} href={(id) => `/title/${id}`} removeLabel={t.removeItem} onRemove={(f) => toggle({ id: f.id, title: f.title, poster: f.poster })} />
        )}
      </section>
      <section aria-labelledby="hist-h">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="hist-h" className="flex items-center gap-2 text-base font-extrabold md:text-lg">
            <span className="h-5 w-1 rounded-full bg-[var(--brand)]" aria-hidden="true" />{t.recentlyViewed}
            <span className="text-sm font-semibold text-muted-foreground">{history.length}</span>
          </h2>
          {history.length > 0 && (
            <button type="button" className={clearButton} onClick={clear}><Trash2 className="size-4" aria-hidden="true" />{t.clearHistory}</button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="rounded-[var(--r)] border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">{t.emptyHistory}</p>
        ) : (
          <Grid items={history.map((h) => ({ id: h.id, title: h.title, poster: h.poster }))} href={(id) => `/title/${id}`} removeLabel={t.removeItem} />
        )}
      </section>
    </div>
  );
}
