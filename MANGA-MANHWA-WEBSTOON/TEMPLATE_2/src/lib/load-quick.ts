import type { Site } from "@/kit/cms";

export type QuickHit = { id: string; name: string; cover: string; year: number | null; kind: string; country: string; count: number | null };
export type QuickAnswer = { items?: QuickHit[]; down?: boolean };

/** The suggestions of the search panel, from the program of the website. The static build uses load-quick-static.ts. */
export async function loadQuick(_site: Site | null, q: string, signal: AbortSignal): Promise<QuickAnswer> {
  const answer = await fetch(`/api/quick?q=${encodeURIComponent(q)}`, { signal });
  return (await answer.json()) as QuickAnswer;
}
