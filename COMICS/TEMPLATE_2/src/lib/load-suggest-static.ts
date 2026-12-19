// Static build (ADR-002): next.config.mjs uses this file for "@/lib/load-suggest". No program: the browser asks the Worker.
// The same answer and the same limits as app/api/suggest/route.server.ts.
import { list, publishers } from "@/catalog";
import type { Site } from "@/kit/cms";
import type { Suggestions } from "@/lib/load-suggest";

export async function loadSuggest(site: Site, text: string, signal: AbortSignal): Promise<Suggestions> {
  const q = text.trim().slice(0, 60);
  const empty: Suggestions = { series: [], publishers: [] };
  if (q.length < 2) return empty;
  try {
    const [found, houses] = await Promise.all([list(site, { q, perPage: 6 }).catch(() => null), publishers(1).catch(() => [])]);
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    const low = q.toLowerCase();
    return {
      series: (found?.items ?? []).map((t) => ({ id: t.id, name: t.name, cover: t.cover, maker: t.maker?.name ?? "" })),
      publishers: houses.filter((p) => p.name.toLowerCase().includes(low)).slice(0, 3).map((p) => ({ id: p.id, name: p.name, image: p.image })),
    };
  } catch (error) {
    if (signal.aborted) throw error;
    return empty;
  }
}
