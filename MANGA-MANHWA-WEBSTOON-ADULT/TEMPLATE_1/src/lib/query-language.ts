// The small search language of /search?q=...  Pure code: no imports at run time, so a script can test it.
//   words            plain words, matched against titles ("quoted phrase" is one word)
//   tag:"name"       -tag:"name"      has / has not this tag
//   genre:name       -genre:name      has / has not this genre
//   country:kr       status:finished  year:2020 or year:2018-2020      sort:popular
// A part that is not understood stays in the list with ok = false: it is shown crossed out and does not change the result.
import type { Facets, Query } from "@/catalog/types";

export type Term = { kind: "word" | "field"; key: string; value: string; negated: boolean; ok: boolean };

const FIELDS = ["tag", "genre", "country", "status", "year", "sort"] as const;
const COUNTRIES = ["JP", "KR", "CN", "TW"];
const STATUS: Record<string, string> = {
  ongoing: "RELEASING", releasing: "RELEASING", finished: "FINISHED", completed: "FINISHED", complete: "FINISHED",
  upcoming: "NOT_YET_RELEASED", unreleased: "NOT_YET_RELEASED", hiatus: "HIATUS", cancelled: "CANCELLED", canceled: "CANCELLED",
};
const SORT: Record<string, string> = {
  popular: "popular", recent: "newest", newest: "newest", top: "score", rated: "score", score: "score", trending: "trending",
  oldest: "oldest", updated: "updated", favorites: "favorites", az: "az", za: "za",
};

/** The three sorts of the buttons: the word of the language, and the sort of the catalog. */
export const SORT_BUTTONS = [
  { word: "recent", sort: "newest" }, { word: "popular", sort: "popular" }, { word: "top", sort: "score" },
] as const;

const year = (value: string): [number, number | undefined] | null => {
  const found = /^(\d{4})(?:-(\d{4}))?$/.exec(value);
  if (!found) return null;
  const from = Number(found[1]), to = found[2] ? Number(found[2]) : undefined;
  if (from < 1900 || from > 2100 || (to !== undefined && (to < from || to > 2100))) return null;
  return [from, to];
};

function check(key: string, value: string, negated: boolean): boolean {
  if (!value) return false;
  if (key === "tag" || key === "genre") return true; // the names are checked against the catalog in understand()
  if (negated) return false; // only tag and genre can be excluded
  if (key === "country") return COUNTRIES.includes(value.toUpperCase());
  if (key === "status") return value.toLowerCase() in STATUS;
  if (key === "year") return !!year(value);
  if (key === "sort") return value.toLowerCase() in SORT;
  return false;
}

/** Splits the text into terms. Never throws; an open quote ends at the end of the text. */
export function parse(text: string): Term[] {
  const terms: Term[] = [];
  const s = text.slice(0, 500);
  let i = 0;
  const quoted = () => {
    const end = s.indexOf('"', i + 1);
    const value = s.slice(i + 1, end < 0 ? s.length : end);
    i = end < 0 ? s.length : end + 1;
    return value.trim();
  };
  const bare = () => {
    const start = i;
    while (i < s.length && !/\s/.test(s[i])) i++;
    return s.slice(start, i);
  };
  while (i < s.length) {
    if (/\s/.test(s[i])) { i++; continue; }
    const negated = s[i] === "-" && /^-[a-z]+:/i.test(s.slice(i, i + 12));
    const head = /^-?([a-z]+):/i.exec(s.slice(i, i + 12));
    if (head) {
      const key = head[1].toLowerCase();
      i += head[0].length;
      const value = s[i] === '"' ? quoted() : bare();
      const known = (FIELDS as readonly string[]).includes(key);
      terms.push({ kind: "field", key, value, negated, ok: known && check(key, value, negated) });
    } else {
      const value = s[i] === '"' ? quoted() : bare();
      if (value) terms.push({ kind: "word", key: "", value, negated: false, ok: true });
    }
  }
  return terms;
}

const plainValue = (value: string) => value.replace(/"/g, "").trim();

/** The text of one term, as the visitor can write it. */
export function format(term: Term): string {
  const value = plainValue(term.value);
  const text = /\s/.test(value) ? `"${value}"` : value;
  return term.kind === "word" ? text : `${term.negated ? "-" : ""}${term.key}:${text}`;
}

export const join = (terms: Term[]) => terms.map(format).filter(Boolean).join(" ");
export const without = (terms: Term[], index: number) => terms.filter((_, i) => i !== index);

/** Puts one value for a field (sort, country...) in place of the old ones. */
export const withField = (terms: Term[], key: string, value: string): Term[] => [
  ...terms.filter((t) => !(t.kind === "field" && t.key === key)),
  { kind: "field", key, value, negated: false, ok: true },
];

/** The sort that the terms ask for (the last valid one), as the word of the catalog, or "". */
export const sortOf = (terms: Term[]) => {
  const last = [...terms].reverse().find((t) => t.kind === "field" && t.key === "sort" && t.ok);
  return last ? SORT[last.value.toLowerCase()] : "";
};

/** Looks for a name without caring for the case. */
const canonical = (names: { name: string }[], value: string) => {
  const wanted = plainValue(value).toLowerCase();
  return names.find((n) => n.name.toLowerCase() === wanted)?.name;
};

/**
 * Turns the terms into a catalog query. Tag, genre and sort names are checked against the facets of the catalog;
 * a name that the catalog does not know makes the term not ok. `facets` null: the names pass as they are.
 */
export function understand(terms: Term[], facets: Pick<Facets, "genres" | "tags" | "sorts" | "countries" | "statuses"> | null):
  { terms: Term[]; query: Query } {
  const query: Query = {};
  const words: string[] = [];
  const checked = terms.map((term): Term => {
    if (term.kind === "word" || !term.ok) return term;
    const value = plainValue(term.value);
    const known = (list: { name: string }[] | undefined) => (facets ? canonical(list ?? [], value) : value);
    if (term.key === "tag") {
      const name = known(facets?.tags);
      if (!name) return { ...term, ok: false };
      (term.negated ? (query.notTags ??= []) : (query.tags ??= [])).push(name);
    } else if (term.key === "genre") {
      const name = known(facets?.genres);
      if (!name) return { ...term, ok: false };
      (term.negated ? (query.notGenres ??= []) : (query.genres ??= [])).push(name);
    } else if (term.key === "country") {
      const code = value.toUpperCase();
      if (facets && !facets.countries.includes(code)) return { ...term, ok: false };
      query.country = code;
    } else if (term.key === "status") {
      const status = STATUS[value.toLowerCase()];
      if (facets && !facets.statuses.includes(status)) return { ...term, ok: false };
      query.status = status;
    } else if (term.key === "year") {
      const range = year(value)!;
      query.year = range[0];
      query.yearTo = range[1];
    } else if (term.key === "sort") {
      const sort = SORT[value.toLowerCase()];
      if (facets && !facets.sorts.includes(sort)) return { ...term, ok: false };
      query.sort = sort;
    }
    return term;
  });
  for (const term of checked) if (term.kind === "word") words.push(term.value);
  if (words.length) query.q = words.join(" ");
  return { terms: checked, query };
}
