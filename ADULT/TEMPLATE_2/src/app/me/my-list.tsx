"use client";
import { useSite } from "@/components/site-context";
import { Card, Grid } from "@/components/card";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";
import { myWords } from "@/lib/words";

/** Favorites and history stay in this browser: the same small grid as everywhere. */
export function MyList() {
  const { t, language } = useSite();
  const w = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  return (
    <div className="xv-mylist">
      <div className="xv-bar"><h1 className="xv-h1">{t.account}<small>{t.localNote}</small></h1></div>
      <section aria-labelledby="fav-h">
        <h2 id="fav-h" className="xv-section-h">{t.favorites} ({favorites.length})</h2>
        {favorites.length === 0 ? <p className="xv-meta">{t.emptyFavorites}</p> : (
          <Grid>
            {favorites.map((f) => (
              <Card key={f.id} href={`/title/${f.id}`} title={f.title} image={f.poster} meta=""
                extra={<button type="button" className="xv-card-x" onClick={() => toggle(f)}>{w.remove}</button>} />
            ))}
          </Grid>
        )}
      </section>
      <section aria-labelledby="history-h" id="history">
        <h2 id="history-h" className="xv-section-h">
          {w.history} ({history.length})
          {history.length > 0 && <button type="button" className="xv-card-x" style={{ marginInlineStart: "0.75rem" }} onClick={clear}>{w.clear}</button>}
        </h2>
        {history.length === 0 ? <p className="xv-meta">{w.emptyHistory}</p> : (
          <Grid>{history.map((h) => <Card key={h.id} href={h.path} title={h.title} image={h.poster} meta="" />)}</Grid>
        )}
      </section>
    </div>
  );
}
