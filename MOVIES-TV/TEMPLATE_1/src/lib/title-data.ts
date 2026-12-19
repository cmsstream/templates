import "@/lib/server-only";
import { details, season as seasonOf } from "@/catalog";
import type { Details, Unit } from "@/catalog";
import type { Site } from "@/kit/cms";

/** One title and the episodes of the wanted season (the first season when the number is wrong). Null: no such title. */
export async function loadTitle(site: Site, id: string, wanted?: string | number | null): Promise<{ title: Details; season: number; units: Unit[] } | null> {
  const title = await details(site, id);
  if (!title) return null;
  const n = Number(wanted);
  const first = title.seasons[0]?.number ?? 1;
  const season = title.seasons.some((s) => s.number === n) ? n : first;
  const units = season === first ? title.units : await seasonOf(site, id, season).catch(() => []);
  return { title, season, units };
}
