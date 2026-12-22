import type { Site } from "@/kit/cms";

/** Episode numbers from the adult anime provider, through the video proxy Worker of this website. Used only when
 *  AniList has no episode count (episodes: null) for the title. Empty: the provider or the Worker did not answer. */
export async function sourceEpisodes(site: Site, anilistId: string): Promise<number[]> {
  const workers = (site.proxy_workers ?? []).map((url) => url.replace(/\/+$/, "")).filter(Boolean);
  if (!workers.length || !/^\d{1,9}$/.test(anilistId)) return [];
  const headers: Record<string, string> = { Accept: "application/json" };
  // The server build asks the Worker itself: it sends the origin of the website (the browser sends its own Origin).
  if (process.env.NEXT_PUBLIC_STATIC !== "1") {
    headers.Origin = `https://${site.host}`;
    headers.Referer = `https://${site.host}/`;
  }
  for (const worker of workers) {
    try {
      const answer = await fetch(`${worker}/episodes/anime-adult/${anilistId}`, {
        headers,
        cache: process.env.NEXT_PUBLIC_STATIC === "1" ? "default" : "no-store",
        signal: AbortSignal.timeout(20_000),
      });
      if (!answer.ok) continue;
      const data = (await answer.json()) as { episodes?: unknown };
      const numbers = Array.isArray(data.episodes)
        ? data.episodes.map(Number).filter((n) => Number.isInteger(n) && n > 0 && n <= 2000)
        : [];
      const unique = [...new Set(numbers)].sort((a, b) => a - b);
      if (unique.length) return unique;
    } catch {
      // try the next Worker
    }
  }
  return [];
}
