import type { Site } from "@/kit/cms";
import type { Unit } from "./types";

// Chapters and page pictures from the manga provider, through the Worker of this website (/_manga/chapters,
// /_manga/pages -> CMS relay public_manga_provider -> VPS provider -> MangaDex). Static build only: the server
// build keeps the old MangaDex chapter list (no pages) for now.
type Raw = any;
type Refs = { anilist?: string; mangaUpdates?: string; mal?: string; title?: string };

const memory = new Map<string, { until: number; value: unknown }>();

async function ask(path: string, params: Record<string, string>): Promise<Raw | null> {
  if (process.env.NEXT_PUBLIC_STATIC !== "1") return null;
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) if (value) query.set(name, value);
  const url = `/_manga/${path}?${query}`;
  const saved = memory.get(url);
  if (saved && saved.until > Date.now()) return saved.value as Raw;
  try {
    const answer = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(25_000) });
    if (!answer.ok) return null;
    const value = await answer.json();
    if (memory.size > 300) memory.clear();
    memory.set(url, { until: Date.now() + 5 * 60 * 1000, value });
    return value;
  } catch {
    return null;
  }
}

/** The chapters of a title from MangaDex (through the provider). Empty: not found or not available. */
export async function chaptersFor(site: Site, refs: Refs, language: string, rating = "safe,suggestive"): Promise<Unit[]> {
  const lang = String(language || "en").toLowerCase();
  const found = await ask("chapters", {
    source: "mangadex",
    anilist: refs.anilist ?? "", mangaupdates: refs.mangaUpdates ?? "", mal: refs.mal ?? "", title: refs.title ?? "",
    lang, rating,
  });
  const rows: Raw[] = Array.isArray(found?.chapters) ? found.chapters : [];
  return rows.filter((row) => row && row.id).map((row) => ({
    id: String(row.id), number: String(row.number ?? "1"),
    season: row.volume !== null && row.volume !== undefined && row.volume !== "" ? Number(row.volume) || null : null,
    name: String(row.title || ""), date: String(row.date || "").slice(0, 10), image: "", text: "", minutes: null,
    pages: Number(row.pages) || null,
  }));
}

/** The page pictures of one chapter (chapter ID = MangaDex chapter UUID). */
export async function pagesFor(unitId: string): Promise<string[]> {
  const found = await ask("pages", { source: "mangadex", chapter: unitId });
  const rows: Raw[] = Array.isArray(found?.pages) ? found.pages : [];
  return rows.map((row) => (typeof row === "string" ? row : row?.url)).filter((url: unknown) => typeof url === "string" && /^https:\/\//i.test(url));
}
