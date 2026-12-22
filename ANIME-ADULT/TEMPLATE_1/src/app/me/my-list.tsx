"use client";
import { Trash2, X } from "lucide-react";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { useFavorites, type Favorite } from "@/kit/favorites";
import { useHistory, type Seen } from "@/lib/history";

const wall = "gallery";

function Cover({ src, name }: { src: string; name: string }) {
  return src
    ? <img src={src} alt="" width={460} height={690} loading="lazy" className="size-full object-cover" />
    : <span aria-hidden="true" className="grid size-full place-items-center text-3xl font-bold text-muted-foreground">{name.slice(0, 1)}</span>;
}

/** Favorites and history stay in this browser. */
export function MyList() {
  const { t, w } = useSite();
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  const card = (f: Favorite | Seen, href: string, action?: React.ReactNode) => (
    <article>
      <Link href={href} title={f.title} tabIndex={-1} aria-hidden="true" className="block aspect-[2/3] overflow-hidden rounded-2xl bg-secondary"><Cover src={f.poster} name={f.title} /></Link>
      <div className="mt-2.5 flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <Link href={href} title={f.title} className="line-clamp-2 text-[0.95rem] font-semibold leading-snug hover:underline md:text-base" dir="auto">{f.title}</Link>
          {"unit" in f && f.unit ? <p className="mt-1 text-[0.82rem] text-muted-foreground">{t.episode} {f.unit}</p> : null}
        </div>
        {action}
      </div>
    </article>
  );
  return (
    <div className="mx-auto flex max-w-[110rem] flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{t.account}</h1>
        <p className="mt-1 text-muted-foreground">{t.localNote}</p>
      </div>
      <section aria-labelledby="fav-title" className="flex flex-col gap-3">
        <h2 id="fav-title" className="text-xl font-bold">{t.favorites}</h2>
        {favorites.length === 0 ? <p className="rounded-2xl border p-6 text-muted-foreground">{t.emptyFavorites}</p> : (
          <ul className={wall}>
            {favorites.map((f) => (
              <li key={f.id} className="min-w-0">
                {card(f, `/title/${f.id}`, (
                  <button type="button" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })} aria-label={`${w.remove}: ${f.title}`} title={w.remove}
                    className="-me-2.5 -mt-2.5 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground">
                    <X size={18} aria-hidden="true" />
                  </button>
                ))}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="hist-title" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="hist-title" className="text-xl font-bold">{t.recent}</h2>
          {history.length > 0 && (
            <button type="button" onClick={clear} className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold hover:bg-secondary">
              <Trash2 size={16} aria-hidden="true" />{w.clearHistory}
            </button>
          )}
        </div>
        {history.length === 0 ? <p className="rounded-2xl border p-6 text-muted-foreground">{t.emptyRecent}</p> : (
          <ul className={wall}>
            {history.map((h) => <li key={h.id} className="min-w-0">{card(h, h.path)}</li>)}
          </ul>
        )}
      </section>
    </div>
  );
}
