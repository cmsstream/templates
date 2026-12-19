import "@/lib/server-only";
import { replicasFromEnv } from "@/kit/replicas";

/** The catalog does not answer, or its API link is missing (CMS → API links). The pages show t.noCatalog. */
export class CatalogDown extends Error {}

/** The address and the key of one format: the CMS writes them in CMS_REPLICAS at Save and publish. */
export function linkOf(format: string): { url: string; key: string } | null {
  const found = replicasFromEnv().find((r) => r.format === format && r.url);
  return found ? { url: found.url.replace(/\/+$/, ""), key: found.key ?? "" } : null;
}

const memory = new Map<string, { until: number; value: unknown }>();
const waiting = new Map<string, Promise<unknown>>();

/** A JSON answer, kept in memory (seconds). The same question at the same time is asked one time. null: status 404. */
export async function getJson<T>(url: string, init: RequestInit = {}, seconds = 1800, name = url): Promise<T> {
  const key = `${name}|${init.body ?? ""}`;
  const saved = memory.get(key);
  if (saved && saved.until > Date.now()) return saved.value as T;
  const running = waiting.get(key);
  if (running) return running as Promise<T>;
  const ask = (async () => {
    try {
      // Static build: the browser keeps the answers of the Worker too (fewer requests).
      const cache = process.env.NEXT_PUBLIC_STATIC === "1" ? "default" : "no-store";
      const answer = await fetch(url, { ...init, cache, signal: AbortSignal.timeout(15_000) });
      if (answer.status === 404) return null;
      if (!answer.ok) throw new CatalogDown(`status ${answer.status}`);
      const value = await answer.json();
      if (memory.size > 800) memory.clear();
      memory.set(key, { until: Date.now() + seconds * 1000, value });
      return value;
    } catch (error) {
      if (saved) return saved.value; // an old answer is better than no page
      // The address can contain a key: never write it in the log.
      throw error instanceof CatalogDown ? error : new CatalogDown(error instanceof Error ? error.name : "error");
    } finally {
      waiting.delete(key);
    }
  })();
  waiting.set(key, ask);
  return ask as Promise<T>;
}
