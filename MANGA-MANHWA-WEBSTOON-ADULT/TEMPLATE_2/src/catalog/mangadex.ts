import "@/lib/server-only";
import { getJson, linkOf } from "./http";
import type { Unit } from "./types";

/** MangaDex: the real chapter list (number, name, date, pages). Empty without the API link "mangadex"
 * (address https://api.mangadex.org, no key). */
export async function chapters(anilistId: string, names: string[], language: string, adult: boolean): Promise<Unit[]> {
  const link = linkOf("mangadex");
  if (!link) return [];
  const headers = { "User-Agent": "cms-template" };
  const ratings = (adult ? ["erotica", "pornographic"] : ["safe", "suggestive"]).map((r) => `&contentRating[]=${r}`).join("");
  try {
    for (const name of names.slice(0, 2)) {
      const search = await getJson<any>(`${link.url}/manga?limit=10&title=${encodeURIComponent(name)}${ratings}`, { headers }, 6 * 3600);
      const manga = (search?.data ?? []).find((m: any) => m.attributes?.links?.al === anilistId);
      if (!manga) continue;
      const feed = async (lang: string) => (await getJson<any>(
        `${link.url}/manga/${manga.id}/feed?limit=500&order[chapter]=asc&translatedLanguage[]=${lang}${ratings}`, { headers }, 3600))?.data ?? [];
      let found = await feed(language);
      if (!found.length && language !== "en") found = await feed("en");
      const seen = new Set<string>();
      return found.flatMap((c: any): Unit[] => {
        const number = String(c.attributes.chapter ?? "0");
        if (seen.has(number)) return [];
        seen.add(number);
        return [{ id: number, number, season: Number(c.attributes.volume) || null, name: c.attributes.title ?? "", image: "", text: "",
          date: String(c.attributes.publishAt ?? "").slice(0, 10), minutes: null, pages: c.attributes.pages ?? null }];
      });
    }
  } catch {
    // MangaDex does not answer: the chapter numbers of AniList stay
  }
  return [];
}
