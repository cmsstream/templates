"use client";
import Link from "@/components/link";
import { X } from "lucide-react";
import { useWords } from "@/components/use-words";
import { Cover } from "@/components/cover";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";

/** Favorites and history stay in this browser. Remove one by one, or clear. */
export function MyList() {
  const { t, w } = useWords();
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <>
      <h1 className="text-2xl font-extrabold md:text-4xl">{t.account}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t.localNote}</p>

      <section aria-labelledby="fav" className="mt-8">
        <h2 id="fav" className="mb-3 text-xl font-extrabold">{t.favorites}</h2>
        {favorites.length === 0 ? <p className="gc-panel p-6 text-muted-foreground">{t.emptyFavorites}</p> : (
          <ul className="gc-grid">
            {favorites.map((f) => (
              <li key={f.id} className="gc-card">
                <Link href={`/title/${f.id}`} className="gc-cover" tabIndex={-1} aria-hidden="true"><Cover src={f.poster} name={f.title} /></Link>
                <div className="gc-plank" aria-hidden="true" />
                <h3 className="line-clamp-2 text-sm font-bold" title={f.title}><Link href={`/title/${f.id}`} className="hover:underline" dir="auto">{f.title}</Link></h3>
                <button type="button" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })}
                  className="mt-1 inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-xs font-semibold text-muted-foreground hover:bg-secondary">
                  <X size={14} aria-hidden="true" />{t.removeFavorite}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="hist" className="mt-10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="hist" className="text-xl font-extrabold">{w.history}</h2>
          {history.length > 0 && <button type="button" onClick={clear} className="gc-chip">{w.clearHistory}</button>}
        </div>
        {history.length === 0 ? <p className="gc-panel p-6 text-muted-foreground">{w.emptyHistory}</p> : (
          <ul className="gc-panel p-1">
            {history.map((h) => (
              <li key={h.id}>
                <Link href={h.path} className="gc-row-item !grid-cols-[auto_1fr]">
                  <span className="block aspect-[2/3] w-10 overflow-hidden rounded-md bg-secondary"><Cover src={h.poster} name={h.title} /></span>
                  <span className="min-w-0 truncate font-semibold" title={h.title} dir="auto">{h.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
