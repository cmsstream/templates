"use client";
import Link from "@/components/link";
import { Cover } from "@/components/cover";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";
import { myWords } from "@/lib/words";

/** Favorites and history stay in this browser. Every cover has a remove button under it. */
export function MyList() {
  const { t, language } = useSite();
  const w = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <div className="wrap space-y-8 py-4">
      <h1 className="text-lg font-bold">{t.account}</h1>
      <p className="-mt-6 text-sm text-muted-foreground">{t.localNote}</p>

      <section aria-labelledby="saved">
        <h2 id="saved" className="section-head">{t.favorites} <span className="font-normal text-muted-foreground">{favorites.length}</span></h2>
        {favorites.length === 0 ? (
          <p className="text-muted-foreground">{t.emptySaved}</p>
        ) : (
          <ul className="wall m-0 list-none p-0">
            {favorites.map((f) => (
              <li key={f.id} className="min-w-0">
                <Cover href={`/title/${f.id}`} name={f.title} src={f.poster} />
                <button type="button" className="link-quiet mt-1 min-h-8 text-sm underline underline-offset-2" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })}>
                  {w.remove}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="seen">
        <h2 id="seen" className="section-head">
          {w.history} <span className="font-normal text-muted-foreground">{history.length}</span>
          {history.length > 0 && <button type="button" className="btn ms-auto !min-h-9 !px-3 text-sm font-normal" onClick={clear}>{w.clear}</button>}
        </h2>
        {history.length === 0 ? (
          <p className="text-muted-foreground">{w.emptyHistory}</p>
        ) : (
          <ul className="wall m-0 list-none p-0">
            {history.map((h) => (
              <li key={h.id} className="min-w-0">
                <Cover href={h.path} name={h.title} src={h.poster} />
                {h.unit && <Link href={h.path} className="link-quiet mt-1 inline-block text-sm">{w.chapterN.replace("{n}", h.unit)}</Link>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
