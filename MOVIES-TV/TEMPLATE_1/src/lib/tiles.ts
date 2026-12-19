// The small shape of a title that the rows and the tiles need. The server makes it, the client components get it.
import type { Title } from "@/catalog/types";

export type TileData = {
  id: string; name: string;
  image: string; // 16:9 picture, can be empty
  cover: string; // poster 2:3, can be empty
  year: number | null; minutes: number | null; genres: string[]; kind: string; score: number | null;
  href?: string; // another address than /title/<id>
  card?: boolean; // false: no preview card (the continue row)
  badge?: string; // a small text on the picture
};

export const toTile = (t: Title): TileData => ({
  id: t.id, name: t.name, image: t.banner, cover: t.cover, year: t.year, minutes: t.minutes, genres: t.genres.slice(0, 3), kind: t.kind, score: t.score,
});

/** The facts of a title that the page may show: only what the catalog gave. */
export const fact = (t: { facts: { key: string; value: string }[] }, key: string) => t.facts.find((f) => f.key === key)?.value ?? "";

/** The address of a page with some search parameters; empty values are left out. */
export function href(path: string, params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") search.set(k, String(v));
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}
