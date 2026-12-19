"use client";
import { Trash2, X } from "lucide-react";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { Cover } from "@/components/cover";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";
import { dateText } from "@/lib/format";
import { myWords } from "@/lib/words";

/** Favorites and history stay in this browser. */
export function MyList() {
  const { t, language } = useSite();
  const w = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <>
      <section className="cx-dark cx-cut-b" aria-labelledby="me-title">
        <div className="cx-wrap cx-series-head">
          <h1 id="me-title" className="cx-display mb-2" style={{ fontSize: "clamp(2.4rem, 7vw, 4.8rem)" }}>{t.account}</h1>
          <p className="cx-muted m-0 max-w-xl">{t.localNote}</p>
        </div>
      </section>
      <div className="cx-wrap cx-section">
        <h2 className="cx-head mb-5">{t.favorites}</h2>
        {favorites.length === 0 ? <p className="cx-empty m-0">{t.emptyFavorites}</p> : (
          <ul className="cx-grid">
            {favorites.map((f) => (
              <li key={f.id} className="relative">
                <Link href={`/title/${f.id}`} className="cx-issue" title={f.title}>
                  <div className="cx-issue-art"><Cover src={f.poster} alt={f.title} /></div>
                  <p className="cx-issue-name cx-clamp-2" dir="auto">{f.title}</p>
                </Link>
                <button type="button" className="cx-iconbtn absolute top-1 end-1 bg-[var(--brand)] text-[var(--brand-ink)]" aria-label={`${t.removeFavorite}: ${f.title}`}
                  onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })}><X size={18} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        )}

        <div className="cx-sechead mt-12">
          <h2 className="cx-head">{w.recentlyOpened}</h2>
          {history.length > 0 && (
            <button type="button" className="cx-btn cx-btn-ghost" onClick={clear}><Trash2 size={16} aria-hidden="true" />{w.clearAll}</button>
          )}
        </div>
        {history.length === 0 ? <p className="cx-empty m-0">{w.emptyHistory}</p> : (
          <ul className="cx-rows">
            {history.map((h) => (
              <li key={h.id} className="cx-row-wrap">
                <div className="cx-row">
                  <Cover src={h.poster} alt="" width={112} height={168} />
                  <div className="flex min-w-0 flex-col justify-center gap-1">
                    <p className="cx-display m-0 text-xl"><Link href={h.unit ? `${h.path}` : h.path} className="cx-clamp-2" dir="auto">{h.title}</Link></p>
                    <p className="cx-series-meta">{dateText(h.at, language)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
