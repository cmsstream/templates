import type { Site } from "@/kit/cms";

export type Suggestions = {
  series: { id: string; name: string; cover: string; maker: string }[];
  publishers: { id: string; name: string; image: string }[];
};

/** The instant search panel: a few series and publishers for the typed words. The static build uses load-suggest-static.ts. */
export async function loadSuggest(_site: Site, q: string, signal: AbortSignal): Promise<Suggestions> {
  const answer = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal });
  return (await answer.json()) as Suggestions;
}
