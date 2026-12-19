"use client";
import Link from "@/components/link";
import { Trash2, X } from "lucide-react";
import { Pic } from "@/components/cf/pic";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { fmtDate } from "@/lib/cf";
import { useHistory } from "@/lib/history";
import { myWords } from "@/lib/words";

/** Favorites and history stay in this browser. */
export function MyList() {
  const { t, language } = useSite();
  const w = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <div className="cf-stack">
      <header className="cf-pagehead"><h1>{t.account}</h1><p className="cf-bubble">{t.localNote}</p></header>

      <section aria-labelledby="cf-fav" className="cf-panel">
        <h2 id="cf-fav" className="cf-label cf-label-big">{t.favorites}</h2>
        {favorites.length === 0 ? <p className="cf-bubble cf-empty">{t.emptyFavorites}</p> : (
          <ul className="cf-list cf-list-banners">
            {favorites.map((f) => (
              <li key={f.id} className="cf-banner">
                <Link href={`/title/${f.id}`} className="cf-banner-pic"><Pic src={f.poster} alt="" ratio="5 / 2" width={500} height={200} /></Link>
                <h3><Link href={`/title/${f.id}`} title={f.title} dir="auto">{f.title}</Link></h3>
                <button type="button" className="cf-btn cf-btn-quiet" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })}>
                  <X size={16} aria-hidden />{t.removeFavorite}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="cf-hist" className="cf-panel">
        <div className="cf-section-head">
          <h2 id="cf-hist" className="cf-label cf-label-big">{w.history}</h2>
          {history.length > 0 && <button type="button" className="cf-btn cf-btn-quiet" onClick={clear}><Trash2 size={16} aria-hidden />{w.clearHistory}</button>}
        </div>
        {history.length === 0 ? <p className="cf-bubble cf-empty">{w.emptyHistory}</p> : (
          <ol className="cf-issues">
            {history.map((h) => (
              <li key={h.id}>
                <Link href={h.path}>
                  <span className="cf-clamp-1 cf-num" title={h.title} dir="auto">{h.title}</span>
                  <span />
                  <time dateTime={h.at} className="cf-muted">{fmtDate(language, h.at)}</time>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
