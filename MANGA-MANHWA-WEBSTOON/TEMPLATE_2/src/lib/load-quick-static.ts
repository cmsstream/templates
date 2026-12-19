// Static build (ADR-002): next.config.mjs uses this file for "@/lib/load-quick". No program: the browser asks the Worker.
// The same answer and the same limits as app/api/quick/route.server.ts.
import { list } from "@/catalog";
import type { Site } from "@/kit/cms";
import type { QuickAnswer } from "./load-quick";

export async function loadQuick(site: Site | null, q: string, signal: AbortSignal): Promise<QuickAnswer> {
  const text = q.trim().slice(0, 100);
  if (text.length < 2 || !site) return { items: [] };
  try {
    const page = await list(site, { q: text, perPage: 8 });
    // An old question (stopped by the visitor) gives no answer.
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    return { items: page.items.map((t) => ({ id: t.id, name: t.name, cover: t.cover, year: t.year, kind: t.kind, country: t.country, count: t.count })) };
  } catch (error) {
    if (signal.aborted) throw error;
    return { items: [], down: true };
  }
}
