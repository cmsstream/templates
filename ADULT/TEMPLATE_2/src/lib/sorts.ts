import type { MyWords } from "./words";

/** The words of the sorts of the catalog. Only the sorts in facets(site).sorts are shown. */
export const sortWord = (w: MyWords, sort: string): string =>
  ({ newest: w.sortNewest, added: w.sortAdded, updated: w.sortUpdated, longest: w.sortLongest, shortest: w.sortShortest,
    oldest: w.sortOldest, relevant: w.sortRelevant } as Record<string, string>)[sort] ?? sort;
