// Static build (ADR-002): next.config.mjs uses this file for "@/lib/load-suggest". No program: the browser asks the catalog
// (through the Worker). The same answer and the same limits as app/api/suggest/route.server.ts: 80 letters, 6 titles.
import { list, pathOf } from "@/catalog";
import type { Site } from "@/kit/cms";
import type { Hit } from "./load-suggest";

export type { Hit };

export async function loadSuggest(site: Site | null, text: string, signal: AbortSignal): Promise<Hit[]> {
  const q = text.trim().slice(0, 80);
  if (q.length < 2 || !site) return [];
  let items: Hit[];
  try {
    const page = await list(site, { q, perPage: 6 });
    items = page.items.map((t) => ({ id: t.id, name: t.name, year: t.year, cover: t.cover, href: pathOf(t) }));
  } catch {
    items = [];
  }
  // A newer text was typed: the old answer must not show (the same as an aborted fetch).
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  return items;
}
