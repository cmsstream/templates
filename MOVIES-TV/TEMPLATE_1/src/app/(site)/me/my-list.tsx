"use client";
import { Trash2, X } from "lucide-react";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";

/** Favorites and history stay in this browser. */
export function MyList() {
  const { t, m } = useSite();
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  const small = "inline-flex min-h-11 items-center gap-2 rounded-[calc(var(--kit-radius)*0.5)] border border-border px-3 text-sm font-semibold hover:bg-secondary";
  return (
    <div className="px-[var(--gutter)] pb-8 pt-[calc(var(--hdr)+1.25rem)]">
      <h1 className="text-[clamp(1.6rem,3.5vw,2.4rem)] font-bold">{m.myList}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t.localNote}</p>

      <section className="mt-8" aria-labelledby="fav-heading">
        <h2 id="fav-heading" className="mb-3 text-xl font-bold">{t.favorites}</h2>
        {favorites.length ? (
          <ul className="grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
            {favorites.map((f) => (
              <li key={f.id} className="group relative min-w-0">
                <Link href={`/title/${f.id}`} prefetch={false} className="block focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--kit-text)]">
                  <span className="block aspect-[2/3] overflow-hidden rounded-[calc(var(--kit-radius)*0.4)] bg-[var(--kit-surface-2)]">
                    {f.poster && <img src={f.poster} alt="" width={300} height={450} loading="lazy" decoding="async" className="size-full object-cover" />}
                  </span>
                  <span className="mt-2 line-clamp-2 text-sm font-semibold" title={f.title} dir="auto">{f.title}</span>
                </Link>
                <button type="button" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })} aria-label={`${t.removeFavorite}: ${f.title}`} title={t.removeFavorite}
                  className="kit-on-media absolute end-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-black/70 hover:bg-black focus-visible:outline-3 focus-visible:outline-white">
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="py-6 text-muted-foreground">{t.emptyFavorites}</p>}
      </section>

      <section className="mt-12" aria-labelledby="hist-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="hist-heading" className="text-xl font-bold">{m.continueRow}</h2>
          {!!history.length && <button type="button" onClick={clear} className={small}><Trash2 className="size-4" aria-hidden="true" />{m.clearHistory}</button>}
        </div>
        {history.length ? (
          <ul className="grid grid-cols-2 gap-x-1.5 gap-y-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {history.map((h) => (
              <li key={h.id} className="min-w-0">
                <Link href={h.path} prefetch={false} title={h.title} className="tile">
                  {h.poster ? <img src={h.poster} alt="" width={640} height={360} loading="lazy" decoding="async" /> : <span className="tile-empty" dir="auto">{h.title}</span>}
                  <span className="tile-fade">
                    <span className="tile-name" dir="auto">{h.title}</span>
                    {h.unit && <span className="mt-0.5 block text-[0.7rem] opacity-80">{h.unit.replace(/^s(\d+)e(\d+)$/i, (_, s, e) => `${t.season} ${s} · ${t.episode} ${e}`)}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="py-6 text-muted-foreground">{t.emptyRecent}</p>}
      </section>
    </div>
  );
}
