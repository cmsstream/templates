// Static build (ADR-002): next.config.mjs uses this file for "@/lib/load-suggest". No program: the browser asks the catalog
// (through the Worker). The same answer, the same limit (6) as app/api/suggest/route.server.ts.
import { list } from "@/catalog";
import type { Site } from "@/kit/cms";
import type { Hint } from "./load-suggest";

export type { Hint };

export async function loadSuggest(site: Site | null, q: string, signal: AbortSignal): Promise<Hint[]> {
  const words = q.trim().slice(0, 100);
  if (!site || words.length < 2) return [];
  const page = await list(site, { q: words, perPage: 6 }).catch(() => null);
  if (signal.aborted) throw new DOMException("Aborted", "AbortError"); // an old question: the box ignores it
  return (page?.items ?? []).map((t) => ({ id: t.id, name: t.name, cover: t.cover, genre: t.genres[0] ?? "" }));
}
