import type { Site } from "@/kit/cms";

/** One suggestion of the search overlay (the same answer as /api/suggest). */
export type Hit = { id: string; name: string; year: number | null; cover: string; href: string };

/** A few titles for the typed text, from the program of the website. The static build uses load-suggest-static.ts. */
export async function loadSuggest(_site: Site | null, q: string, signal: AbortSignal): Promise<Hit[]> {
  const answer = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal });
  const list = await answer.json();
  if (!Array.isArray(list)) throw new Error("no list");
  return list;
}
