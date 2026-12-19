import type { Unit } from "@/catalog/types";

/** The episodes of one season, from the program of the website. The static build uses load-season-static.ts. */
export async function loadSeason(_language: string, id: string, number: number, signal: AbortSignal): Promise<Unit[]> {
  const answer = await fetch(`/api/movies/season?id=${encodeURIComponent(id)}&n=${number}`, { signal });
  if (!answer.ok) throw new Error(String(answer.status));
  return ((await answer.json()) as { units: Unit[] }).units;
}
