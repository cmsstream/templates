"use client";
import { Trash2, X } from "lucide-react";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { useFavorites, type Favorite } from "@/kit/favorites";
import { useHistory, type Seen } from "@/lib/history";

const wall = "grid grid-cols-[repeat(auto-fill,minmax(min(9.5rem,44%),1fr))] gap-3 md:gap-4";

function Cover({ src, name }: { src: string; name: string }) {
  return src
    ? <img src={src} alt="" width={230} height={345} loading="lazy" className="size-full object-cover" />
    : <span aria-hidden="true" className="grid size-full place-items-center text-3xl font-bold text-muted-foreground">{name.slice(0, 1)}</span>;
}

/** Favorites and history stay in this browser. */
export function MyList() {
  const { t, w } = useSite();
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  const poster = (f: Favorite | Seen, href: string) => (
    <Link href={href} title={f.title} className="relative block aspect-[2/3] overflow-hidden rounded-xl bg-secondary">
      <Cover src={f.poster} name={f.title} />
      <span className="kit-on-media absolute inset-x-1.5 bottom-1.5 rounded-lg bg-black/60 px-2.5 py-1.5 text-[0.8rem] font-semibold leading-snug backdrop-blur-sm">
        <span className="line-clamp-2" dir="auto">{f.title}</span>
        {"unit" in f && f.unit ? <span className="block text-[0.7rem] font-normal opacity-80">{t.episode} {f.unit}</span> : null}
      </span>
    </Link>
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
              <li key={f.id} className="relative min-w-0">
                {poster(f, `/title/${f.id}`)}
                <button type="button" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })} aria-label={`${w.remove}: ${f.title}`} title={w.remove}
                  className="absolute end-1.5 top-1.5 grid size-11 place-items-center rounded-full bg-black/60 text-white backdrop-blur-sm hover:bg-black/80">
                  <X size={18} aria-hidden="true" />
                </button>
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
            {history.map((h) => <li key={h.id} className="min-w-0">{poster(h, h.path)}</li>)}
          </ul>
        )}
      </section>
    </div>
  );
}
