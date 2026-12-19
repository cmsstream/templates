import Link from "@/components/link";
import type { Details } from "@/catalog";
import type { Words } from "@/kit/text";
import { countryName, minutesText, number, scoreText } from "@/lib/format";
import type { MyWords } from "@/lib/words";

const names = (d: Details, roles: string[]) => d.people.filter((p) => roles.includes(p.role)).map((p) => p.name);

/** The narrow credits column of a title: plain facts and plain numbers. */
export function Credits({ title, genreIds, t, w, language }: {
  title: Details; genreIds: Record<string, string>; t: Words; w: MyWords; language: string;
}) {
  const tv = title.kind === "TV";
  const rows: { label: string; value: React.ReactNode }[] = [];
  const add = (label: string, value: React.ReactNode, show: unknown) => { if (show) rows.push({ label, value }); };
  const directors = names(title, ["Director"]);
  const writers = names(title, ["Screenplay", "Writer"]);
  const creators = names(title, ["Creator"]);
  add(w.director, directors.join(", "), directors.length);
  add(w.createdBy, creators.join(", "), creators.length);
  add(w.writer, [...new Set(writers)].join(", "), writers.length);
  add(w.countryWord, title.country && countryName(title.country, language), title.country);
  add(t.year, title.year, title.year);
  add(w.length, minutesText(title.minutes, w), title.minutes);
  add(w.seasonsWord, title.seasons.length, tv && title.seasons.length);
  add(t.episodes, title.count, tv && title.count);
  add(t.genres, title.genres.map((g, i) => (
    <span key={g}>{i > 0 && ", "}{genreIds[g] ? <Link href={`/genre/${genreIds[g]}${tv ? "?kind=TV" : ""}`} className="mag-link">{g}</Link> : g}</span>
  )), title.genres.length);
  add(t.studios, title.maker?.name, title.maker);
  const omdb = title.facts.filter((f) => f.key !== "tagline");
  return (
    <dl className="mag-credits">
      {rows.map((r) => (
        <div key={r.label}><dt className="mag-small-caps" dir="auto">{r.label}</dt><dd>{r.value}</dd></div>
      ))}
      {(title.score !== null || omdb.length > 0) && (
        <div>
          <dt className="mag-small-caps">{w.ratings}</dt>
          <dd className="mag-num">
            {title.score !== null && <span style={{ display: "block" }}>TMDB {scoreText(title.score)}{title.popularity ? ` · ${number(title.popularity, language)} ${t.votes}` : ""}</span>}
            {omdb.map((f) => <span key={f.key} style={{ display: "block" }}>{f.key === "Rated" ? `${t.rated} ${f.value}` : `${f.key.replace("Internet Movie Database", "IMDb")} ${f.value}`}</span>)}
          </dd>
        </div>
      )}
    </dl>
  );
}
