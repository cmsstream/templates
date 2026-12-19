import type { Facets, Named } from "@/catalog";
import type { Words } from "@/kit/text";
import { countryName, decadeText, decades } from "@/lib/format";
import type { MyWords } from "@/lib/words";

export type SearchState = { q: string; kind: string; country: string; decade: string; genre: string; sort: string };

/** The big search line. Without text, the filters are words inside a sentence: films from [France] in the [1990s]... */
export function SearchForm({ state, filters, genres, language, t, w }: {
  state: SearchState; filters: Facets | null; genres: Named[]; language: string; t: Words; w: MyWords;
}) {
  const sorts = ["trending", "popular", "score", "newest", "oldest", "az", "votes"];
  const label: Record<string, string> = {
    trending: w.sortTrending, popular: w.sortPopular, score: w.sortScore, newest: w.sortNewest, oldest: w.sortOldest, az: w.sortAz, votes: w.sortVotes,
  };
  const can = (key: string) => (filters?.supports as string[] | undefined)?.includes(key) ?? false;
  const countries = (filters?.countries ?? []).map((c) => ({ c, n: countryName(c, language) })).sort((a, b) => a.n.localeCompare(b.n, language));
  return (
    <form action="/search" method="get" role="search" className="mag-search">
      <label htmlFor="q" className="sr-only">{t.searchFor}</label>
      <input id="q" name="q" type="search" defaultValue={state.q} placeholder={t.searchFor} className="mag-search-input"
        autoComplete="off" enterKeyHint="search" maxLength={120} />
      {!state.q && (
        <p className="mag-sentence">
          <select name="kind" defaultValue={state.kind} aria-label={w.view}>
            <option value="">{w.films} / {w.series}</option>
            <option value="MOVIE">{w.films}</option>
            <option value="TV">{w.series}</option>
          </select>{" "}
          {can("country") && (
            <>
              {w.sFrom}{" "}
              <select name="country" defaultValue={state.country} aria-label={w.countryWord}>
                <option value="">{w.anyCountry}</option>
                {countries.map((x) => <option key={x.c} value={x.c}>{x.n}</option>)}
              </select>{" "}
            </>
          )}
          {can("year") && (
            <>
              {w.sIn}{" "}
              <select name="decade" defaultValue={state.decade} aria-label={t.year}>
                <option value="">{w.anyDecade}</option>
                {decades().map((d) => <option key={d} value={d}>{decadeText(d, w)}</option>)}
              </select>{" "}
            </>
          )}
          {can("genres") && genres.length > 0 && (
            <select name="genre" defaultValue={state.genre} aria-label={w.genreWord}>
              <option value="">{w.anyGenre}</option>
              {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          )}{" "}
          {w.sSorted}{" "}
          <select name="sort" defaultValue={state.sort} aria-label={t.sort}>
            {sorts.map((s) => <option key={s} value={s}>{label[s]}</option>)}
          </select>
        </p>
      )}
      <p style={{ marginTop: "1.5rem" }}><button className="mag-submit">{t.find}</button></p>
    </form>
  );
}
