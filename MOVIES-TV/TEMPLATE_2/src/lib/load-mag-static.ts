// Static build (ADR-002): next.config.mjs uses this file for "@/lib/load-mag". No program: the browser asks the catalog
// (through the Worker) and gives the same answer as /api/mag: the most popular film of the country that has a still.
import { list } from "@/catalog";
import { loadSite } from "@/lib/static-site";

export async function loadMag(code: string): Promise<{ src: string; name: string } | null> {
  const country = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) return null;
  try {
    const page = await list(await loadSite(), { country, kind: "MOVIE", sort: "popular" });
    const found = page.items.find((t) => t.banner);
    return { src: found?.banner ?? "", name: found?.name ?? "" };
  } catch {
    return null;
  }
}
