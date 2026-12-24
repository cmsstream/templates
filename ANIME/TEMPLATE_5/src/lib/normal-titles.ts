import type { MediaList } from "@/types/miruro-api";

/** 18+ on AniList, but shown as normal titles on this website. Every other 18+ title stays out. The Worker has the same
 *  list (worker/src/catalog.ts). */
export const NORMAL_TITLES = [113425, 110270]; // Redo of Healer, Interspecies Reviewers

/** Puts these titles in one page of a list, at the place that AniList gives them.
 *  order: the ids of the same page of AniList with all its titles. */
export function withNormalTitles(list: MediaList[], titles: MediaList[], order: number[]): MediaList[] {
  const result = [...list];
  for (const id of order) {
    const title = titles.find((item) => item.id === id);
    if (!title || result.some((item) => item.id === id)) continue;
    const after = new Set(order.slice(order.indexOf(id) + 1));
    const at = result.findIndex((item) => after.has(item.id));
    result.splice(at < 0 ? result.length : at, 0, title);
  }
  return result;
}
