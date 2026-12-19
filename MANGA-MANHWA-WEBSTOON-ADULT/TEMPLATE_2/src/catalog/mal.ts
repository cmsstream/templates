import "@/lib/server-only";
import { getJson, linkOf } from "./http";

/** MyAnimeList: the score and the rank of a title (from the MAL ID of AniList). Empty without the API link "mal"
 * (address https://api.myanimelist.net/v2, key = the client ID). */
export async function malFacts(type: "anime" | "manga", id: number | null): Promise<{ key: string; value: string }[]> {
  const link = linkOf("mal");
  if (!link?.key || !id) return [];
  const found = await getJson<any>(`${link.url}/${type}/${id}?fields=mean,rank`, { headers: { "X-MAL-CLIENT-ID": link.key } }, 6 * 3600)
    .catch(() => null);
  return [
    ...(found?.mean ? [{ key: "MyAnimeList", value: `${found.mean} / 10` }] : []),
    ...(found?.rank ? [{ key: "MAL rank", value: `#${found.rank}` }] : []),
  ];
}
