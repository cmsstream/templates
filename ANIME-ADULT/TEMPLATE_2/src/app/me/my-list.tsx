"use client";
import { Trash2 } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";
import { myWords } from "@/lib/words";

function Pic({ src, name }: { src: string; name: string }) {
  return (
    <span className="cb-poster">
      {src ? <img src={src} alt={name} width={460} height={690} loading="lazy" /> : <span className="cb-poster-blank" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>}
    </span>
  );
}

/** Favorites and history stay in this browser. The visitor can remove one favorite or clear a list. */
export function MyList() {
  const { t, language } = useSite();
  const w = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <div className="grid gap-6">
      <h1 className="cb-h1">{t.account}</h1>
      <p className="cb-lead">{t.localNote}</p>
      <section aria-labelledby="fav-h">
        <h2 className="cb-h2" id="fav-h">{t.favorites}
          {favorites.length > 0 && (
            <small>
              <button type="button" className="cb-small-btn" onClick={() => [...favorites].forEach((f) => toggle({ id: f.id, title: f.title, poster: f.poster }))}>
                <Trash2 size={14} aria-hidden="true" />&nbsp;{w.clearAll}
              </button>
            </small>
          )}
        </h2>
        {favorites.length === 0 ? <p className="cb-lead">{t.emptyFavorites}</p> : (
          <ul className="cb-gallery cb-mylist">
            {favorites.map((f) => (
              <li key={f.id}>
                <a href={`/title/${f.id}`} title={f.title}><Pic src={f.poster} name={f.title} /></a>
                <a className="cb-mini-name text-sm font-semibold" href={`/title/${f.id}`} dir="auto">{f.title}</a>
                <button type="button" className="cb-small-btn" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })}>{w.remove}</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="his-h">
        <h2 className="cb-h2" id="his-h">{w.viewed}
          {history.length > 0 && (
            <small>
              <button type="button" className="cb-small-btn" onClick={clear}><Trash2 size={14} aria-hidden="true" />&nbsp;{w.clearAll}</button>
            </small>
          )}
        </h2>
        {history.length === 0 ? <p className="cb-lead">{w.emptyHistory}</p> : (
          <ul className="cb-hist">
            {history.map((h) => (
              <li key={h.id}>
                <a href={h.path} tabIndex={-1} aria-hidden="true"><Pic src={h.poster} name={h.title} /></a>
                <div className="min-w-0">
                  <a className="cb-hname" href={h.path} title={h.title} dir="auto">{h.title}</a>
                  {h.unit && <small className="text-muted-foreground">{t.episode} {h.unit}</small>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
