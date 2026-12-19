"use client";
import { Trash2, X } from "lucide-react";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { Cover } from "@/components/lib/media";
import { Empty } from "@/components/lib/state";
import { useFavorites } from "@/kit/favorites";
import { formatDate } from "@/lib/format";
import { useHistory } from "@/lib/history";
import type { MyWords } from "@/lib/words";

/** Saved series and history. Both stay in this browser: no accounts. */
export function MyList({ w }: { w: MyWords }) {
  const { t, language } = useSite();
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <>
      <p className="lb-muted lb-small">{t.localNote}</p>
      <section className="lb-section" aria-labelledby="saved-title">
        <div className="lb-section-bar">
          <h2 id="saved-title" className="lb-section-title">{w.savedSeries}</h2>
          <span className="lb-badge">{favorites.length}</span>
        </div>
        {favorites.length === 0 ? <Empty text={t.emptyFavorites} action={{ href: "/series", label: w.allSeries }} /> : (
          <ul className="lb-grid">
            {favorites.map((item) => (
              <li key={item.id}>
                <article className="lb-card">
                  <div className="lb-cover">
                    <Link href={`/title/${item.id}`} tabIndex={-1} aria-hidden="true" className="lb-cover-link"><Cover src={item.poster} alt={item.title} /></Link>
                    <button type="button" className="lb-corner-btn" onClick={() => toggle({ id: item.id, title: item.title, poster: item.poster })}
                      aria-label={`${t.removeFavorite}: ${item.title}`} title={t.removeFavorite}><X size={16} aria-hidden="true" /></button>
                  </div>
                  <h3 className="lb-title"><Link href={`/title/${item.id}`} title={item.title} dir="auto">{item.title}</Link></h3>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="lb-section" aria-labelledby="history-title">
        <div className="lb-section-bar">
          <h2 id="history-title" className="lb-section-title">{w.history}</h2>
          <span className="lb-badge">{history.length}</span>
          <span className="lb-grow" />
          {history.length > 0 && <button type="button" className="lb-btn" onClick={clear}><Trash2 size={16} aria-hidden="true" /><span className="lb-btn-text">{w.clearHistory}</span></button>}
        </div>
        {history.length === 0 ? <p className="lb-muted">{w.emptyHistory}</p> : (
          <ol className="lb-rows">
            {history.map((seen) => (
              <li key={seen.id} className="lb-row">
                <Link href={seen.path} className="lb-row-main">
                  <span className="lb-row-pic"><Cover src={seen.poster} alt="" width={40} height={60} /></span>
                  <span className="lb-row-name" dir="auto">{seen.title}</span>
                  <span className="lb-row-num">{seen.unit ?? ""}</span>
                  <span className="lb-row-date">{formatDate(seen.at, language)}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
