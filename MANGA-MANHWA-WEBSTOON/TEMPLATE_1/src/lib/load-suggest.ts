import type { Site } from "@/kit/cms";

export type Hint = { id: string; name: string; cover: string; genre: string };

/** The suggestions for the words of the visitor, from the program of the website. The static build uses load-suggest-static.ts. */
export async function loadSuggest(_site: Site | null, q: string, signal: AbortSignal): Promise<Hint[]> {
  const answer = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal });
  const found = answer.ok ? await answer.json() : [];
  return Array.isArray(found) ? found : [];
}
