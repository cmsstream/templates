"use client";
import Link from "@/components/link";
import { Trash2 } from "lucide-react";
import { useSite } from "@/components/site-context";
import { Container, gridClass } from "@/components/parts";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";
import { fill, myWords } from "@/lib/words";

const pill = "inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-bold hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)]";

/** Favorites and reading history. They stay in this browser. */
export function MyList() {
  const { t, language } = useSite();
  const w = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <Container className="py-6 md:py-8">
      <h1 className="mb-1 text-3xl font-black tracking-tight md:text-4xl">{t.account}</h1>
      <p className="mb-8 text-sm text-muted-foreground">{t.localNote}</p>

      <section aria-labelledby="h-fav">
        <h2 id="h-fav" className="mb-4 text-xl font-black">{t.favorites} <span className="text-base text-muted-foreground">{favorites.length || ""}</span></h2>
        {!favorites.length ? <p className="rounded-[var(--kit-radius)] border border-dashed border-border px-5 py-10 text-center text-muted-foreground">{t.emptyFavorites}</p> : (
          <ul className={gridClass}>
            {favorites.map((f) => (
              <li key={f.id} className="min-w-0">
                <Link href={`/title/${f.id}`} title={f.title} className="group block focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
                  <span className="relative block aspect-square overflow-hidden rounded-[var(--kit-radius)] bg-secondary">
                    {f.poster && <img src={f.poster} alt="" width={360} height={360} loading="lazy" className="absolute inset-0 size-full object-cover object-top" />}
                  </span>
                  <span className="mt-2 line-clamp-2 font-extrabold leading-snug" dir="auto">{f.title}</span>
                </Link>
                <button type="button" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })} aria-label={`${t.removeFavorite}: ${f.title}`} className={`${pill} mt-1 !h-11 w-full justify-center`}>
                  <Trash2 size={16} aria-hidden="true" />{w.remove}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="h-history" className="mt-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="h-history" className="text-xl font-black">{w.history}</h2>
          {history.length > 0 && <button type="button" onClick={clear} className={pill}><Trash2 size={16} aria-hidden="true" />{w.clearHistory}</button>}
        </div>
        {!history.length ? <p className="rounded-[var(--kit-radius)] border border-dashed border-border px-5 py-10 text-center text-muted-foreground">{w.emptyHistory}</p> : (
          <ul className="divide-y divide-border border-y border-border">
            {history.map((s) => (
              <li key={s.id}>
                <Link href={s.unit ? `${s.path}/${encodeURIComponent(s.unit)}` : s.path} className="flex min-h-[4.5rem] items-center gap-4 py-3 hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
                  <span className="block size-14 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {s.poster && <img src={s.poster} alt="" width={112} height={112} loading="lazy" className="size-full object-cover object-top" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 font-extrabold" dir="auto">{s.title}</span>
                    {s.unit && <span className="block text-sm text-muted-foreground">{fill(w.episodeN, s.unit)}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}
