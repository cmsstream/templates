import { replicasFromEnv } from "@/kit/replicas";

// MyAnimeList: the episode count of a title that has none on AniList (from the MAL ID of AniList). It needs the API link
// "mal" (address https://api.myanimelist.net/v2, key = the client ID). Static build: the Worker adds the key
// (TEMPLATES/worker/src/keyed.ts).
const KEEP_MS = 6 * 3600 * 1000;
const memory = new Map<number, { until: number; value: Promise<number | null> }>();

async function ask(id: number): Promise<number | null> {
  const link = replicasFromEnv().find((r) => r.format === "mal" && r.url);
  if (!link?.key) return null;
  const answer = await fetch(`${link.url.replace(/\/+$/, "")}/anime/${id}?fields=num_episodes,status`, {
    headers: { "X-MAL-CLIENT-ID": link.key }, signal: AbortSignal.timeout(8_000),
  });
  if (answer.status === 404) return null;
  if (!answer.ok) throw new Error(`MyAnimeList HTTP ${answer.status}`);
  const found = await answer.json();
  // MyAnimeList writes 0 when it does not know the count. A title that did not start has no episode to show.
  if (found?.status === "not_yet_aired") return null;
  return Number(found?.num_episodes) > 0 ? Number(found.num_episodes) : null;
}

/** null: no API link, no MAL ID, no count, or MyAnimeList does not answer. The page then works as without it. */
export async function malEpisodes(idMal?: number | null): Promise<number | null> {
  if (!idMal) return null;
  const saved = memory.get(idMal);
  if (saved && saved.until > Date.now()) return saved.value;
  if (memory.size > 500) memory.clear();
  const value = ask(idMal).catch(() => {
    memory.delete(idMal); // an error is not an answer: ask again the next time
    return null;
  });
  memory.set(idMal, { until: Date.now() + KEEP_MS, value });
  return value;
}
