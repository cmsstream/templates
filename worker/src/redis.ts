// The shared cache of all the websites: one Redis (Upstash, REST) behind the cache of Cloudflare, which is separate in each
// location. A cache, not a database: only the answers that visitors asked for, and Redis deletes each one after KEEP_SECONDS.
// The CMS puts its address and key in the secret REDIS at deploy. Without it, or if it fails, everything works as before.
import type { Cache } from "./catalog";

const KEEP_SECONDS = 3 * 24 * 3600; // an old answer is used only when the catalog (or the CMS) does not answer
const SAVE_SETTINGS_SECONDS = 6 * 3600; // the settings of a website: one copy each 6 hours is enough for a backup
const PAUSE = 30_000; // Redis does not answer: do not ask it again for 30 seconds
const MAX_SIZE = 1_000_000;

type Entry = { until: number; body: string };
type Link = { url: string; key: string };
export type SharedCache = Cache & {
  /** An answer that is too old, for when the catalog does not answer. Valid for one minute. */
  old?(key: string): Promise<Response | undefined>;
  /** Keep a copy only as a backup (the settings of a website): Redis is not asked while the CMS answers. */
  backup?(key: string, body: string): Promise<void>;
};

const paused = new Map<string, number>();

function linkOf(secret: string | undefined): Link | null {
  try {
    const found = JSON.parse(secret || "null") as Link | null;
    return found?.url && found.key ? found : null;
  } catch {
    return null;
  }
}

/** One Redis command. undefined: Redis did not answer (never an error for the website). */
async function command(link: Link, parts: (string | number)[]): Promise<unknown> {
  if ((paused.get(link.url) ?? 0) > Date.now()) return undefined;
  try {
    const answer = await fetch(link.url, {
      method: "POST", body: JSON.stringify(parts), signal: AbortSignal.timeout(1500),
      headers: { Authorization: `Bearer ${link.key}`, "Content-Type": "application/json" },
    });
    if (!answer.ok) throw new Error(`Redis ${answer.status}`);
    return ((await answer.json()) as { result?: unknown }).result;
  } catch {
    paused.set(link.url, Date.now() + PAUSE);
    return undefined;
  }
}

const json = (body: string, seconds: number) =>
  new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${seconds}` } });

/** The cache of Cloudflare first, then Redis. Only for the answers of the catalogs: the pages stay in Cloudflare. */
export function sharedCache(local: Cache, secret: string | undefined, later: (work: Promise<unknown>) => void): SharedCache {
  const link = linkOf(secret);
  if (!link) return local;
  const shared = (key: string) => /^https:\/\/(anilist|keyed)\.cache\//.test(key);
  const read = new Map<string, Entry>(); // the old answers of this request
  const get = async (key: string): Promise<Entry | undefined> => {
    const found = await command(link, ["GET", `cms:${key}`]);
    if (typeof found !== "string") return undefined;
    try {
      const entry = JSON.parse(found) as Entry;
      return typeof entry.body === "string" ? entry : undefined;
    } catch {
      return undefined;
    }
  };
  const set = async (key: string, body: string, seconds: number) => {
    if (body.length > MAX_SIZE) return;
    const entry: Entry = { until: Date.now() + seconds * 1000, body };
    await command(link, ["SET", `cms:${key}`, JSON.stringify(entry), "EX", KEEP_SECONDS]);
  };
  return {
    async match(key) {
      const saved = await local.match(key);
      if (saved || !shared(key)) return saved;
      const entry = await get(key);
      if (!entry) return undefined;
      const seconds = Math.floor((entry.until - Date.now()) / 1000);
      if (seconds < 1) {
        read.set(key, entry);
        return undefined;
      }
      const answer = json(entry.body, seconds);
      await local.put(key, answer.clone());
      return answer;
    },
    async put(key, value) {
      if (!shared(key)) return local.put(key, value);
      const body = await value.clone().text();
      await local.put(key, value);
      const seconds = Number(/max-age=(\d+)/.exec(value.headers.get("Cache-Control") ?? "")?.[1] ?? 0);
      if (seconds) later(set(key, body, seconds));
    },
    async old(key) {
      const entry = read.get(key) ?? (shared(key) ? undefined : await get(key));
      if (!entry) return undefined;
      const answer = json(entry.body, 60);
      await local.put(key, answer.clone());
      return answer;
    },
    async backup(key, body) {
      const mark = `${key}/backup`;
      if (await local.match(mark)) return;
      await local.put(mark, json("1", SAVE_SETTINGS_SECONDS));
      later(set(key, body, 0));
    },
  };
}
