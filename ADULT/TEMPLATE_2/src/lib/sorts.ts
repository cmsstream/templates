import type { MyWords } from "./words";

/** The words of the sorts of the catalog. Only the sorts in facets(site).sorts are shown. */
export const sortWord = (w: MyWords, sort: string): string =>
  ({ newest: w.sortNewest, popular: w.sortPopular } as Record<string, string>)[sort] ?? sort;
