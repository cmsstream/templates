"use client";
import Link from "@/components/link";
import { Trash2 } from "lucide-react";
import { useSite } from "@/components/site-context";
import { Cover } from "@/components/eh/bits";
import { useFavorites } from "@/kit/favorites";
import { formatDate } from "@/lib/gallery";
import { useHistory } from "@/lib/history";
import { myWords } from "@/lib/words";

/** Favorites and history, both stay in this browser. */
export function MyList() {
  const { t, language } = useSite();
  const m = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <div className="eh-index">
      <h1 className="eh-h1">{t.account}</h1>
      <p className="eh-muted" style={{ margin: 0 }}>{t.localNote}</p>
      <section className="eh-box" aria-labelledby="fav-h">
        <div className="eh-box-head">
          <h2 id="fav-h">{t.favorites} ({favorites.length})</h2>
          {favorites.length > 0 && (
            <button type="button" className="eh-btn" onClick={() => favorites.forEach((f) => toggle({ id: f.id, title: f.title, poster: f.poster }))}>
              <Trash2 size={13} aria-hidden="true" /> {m.clearBtn}
            </button>
          )}
        </div>
        {favorites.length === 0 ? <p className="eh-pad" style={{ margin: 0 }}>{t.emptyFavorites}</p> : (
          <table className="eh-table eh-compact">
            <thead><tr><th><span className="sr-only">{m.cover}</span></th><th>{m.colTitle}</th><th>{m.colPosted}</th><th><span className="sr-only">{m.remove}</span></th></tr></thead>
            <tbody>
              {favorites.map((f) => (
                <tr key={f.id}>
                  <td className="c-cover"><span className="eh-thumb"><Cover src={f.poster} alt="" width={56} height={84} /></span></td>
                  <td className="c-main"><Link className="eh-title" href={`/title/${f.id}`} prefetch={false} title={f.title} dir="auto">{f.title}</Link></td>
                  <td className="c-date">{formatDate(f.added.slice(0, 10), language)}</td>
                  <td className="c-count">
                    <button type="button" className="eh-btn" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })}>{m.remove}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <section className="eh-box" aria-labelledby="his-h">
        <div className="eh-box-head">
          <h2 id="his-h">{m.history} ({history.length})</h2>
          {history.length > 0 && (
            <button type="button" className="eh-btn" onClick={clear}><Trash2 size={13} aria-hidden="true" /> {m.clearHistory}</button>
          )}
        </div>
        {history.length === 0 ? <p className="eh-pad" style={{ margin: 0 }}>{m.emptyHistory}</p> : (
          <table className="eh-table eh-minimal">
            <thead><tr><th>{m.colTitle}</th><th>{m.chapterWord}</th><th>{m.colPosted}</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="c-main"><Link className="eh-title" href={h.path} prefetch={false} title={h.title} dir="auto">{h.title}</Link></td>
                  <td className="c-type">{h.unit ?? ""}</td>
                  <td className="c-date">{formatDate(h.at.slice(0, 10), language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
