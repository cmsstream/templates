// Static build (ADR-002): next.config.mjs uses this file for "@/lib/load-search". No program: the browser asks the Worker.
// The same questions and the same limits as app/api/library/search/route.server.ts.
import { list, publishers } from "@/catalog";
import { loadSite } from "@/lib/static-site";
import type { Found } from "./load-search";

export type { Found };

export async function loadSearch(query: string, signal: AbortSignal): Promise<Found | null> {
  const q = query.trim().slice(0, 60);
  const empty = { series: [], publishers: [] };
  if (q.length < 2) return empty;
  try {
    const site = await loadSite();
    const [page, all] = await Promise.all([list(site, { q, perPage: 6 }).catch(() => null), publishers().catch(() => [])]);
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    return {
      series: (page?.items ?? []).slice(0, 6).map((t) => ({ id: t.id, name: t.name, year: t.year, cover: t.cover, maker: t.maker?.name ?? "" })),
      publishers: all.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 4).map((p) => ({ id: p.id, name: p.name, image: p.image })),
    };
  } catch (error) {
    if (signal.aborted) throw error;
    return empty;
  }
}
