export type Found = {
  series: { id: string; name: string; year: number | null; cover: string; maker: string }[];
  publishers: { id: string; name: string; image: string }[];
};

/** The instant results of the toolbar search, from the program of the website. The static build uses load-search-static.ts. */
export async function loadSearch(query: string, signal: AbortSignal): Promise<Found | null> {
  const answer = await fetch(`/api/library/search?q=${encodeURIComponent(query)}`, { signal });
  return answer.ok ? ((await answer.json()) as Found) : null;
}
