"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";
import { myWords } from "@/lib/words";

/** Favorites and history stay in this browser: two plain lists with thin rules. */
export function MyList() {
  const { t, language } = useSite();
  const w = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  const row = (key: string, href: string, name: string, poster: string, action: React.ReactNode) => (
    <li key={key}>
      <span aria-hidden="true">
        <span className="mag-still" style={{ aspectRatio: "2/3", width: "4rem" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {poster ? <img src={poster} alt="" width={64} height={96} loading="lazy" /> : <span className="mag-still-empty" style={{ fontSize: "1.2rem" }}>{name.slice(0, 1)}</span>}
        </span>
      </span>
      <Link href={href} className="mag-display mag-d3 mag-clamp2" title={name} dir="auto">{name}</Link>
      {action}
    </li>
  );
  return (
    <>
      <header className="mag-page-head">
        <p className="mag-small-caps">{t.localNote}</p>
        <h1 className="mag-display mag-d1">{t.account}</h1>
      </header>
      <section className="mag-section" aria-labelledby="fav" style={{ paddingTop: "1rem" }}>
        <div className="mag-section-head"><h2 id="fav" className="mag-display">{t.favorites}</h2></div>
        {favorites.length === 0 ? <p className="mag-muted">{t.emptyFavorites}</p> : (
          <ul className="mag-list">
            {favorites.map((f) => row(f.id, `/title/${f.id}`, f.title, f.poster,
              <button type="button" className="mag-link mag-small-caps" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })}>{t.removeFavorite}</button>))}
          </ul>
        )}
      </section>
      <section className="mag-section" aria-labelledby="hist">
        <div className="mag-section-head">
          <h2 id="hist" className="mag-display">{t.recent}</h2>
          {history.length > 0 && <button type="button" className="mag-link mag-small-caps" style={{ marginInlineStart: "auto" }} onClick={clear}>{w.clearAll}</button>}
        </div>
        {history.length === 0 ? <p className="mag-muted">{t.emptyRecent}</p> : (
          <ul className="mag-list">{history.map((h) => row(h.id, h.path, h.title, h.poster, <span />))}</ul>
        )}
      </section>
    </>
  );
}
