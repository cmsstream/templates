// The clearance cookie of the manga API (cf_clearance + the other cookies) and the User-Agent of the browser that got
// it. Redis when REDIS_URL is configured (a restart keeps it), else a JSON file in CACHE_DIR.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { isRedisConfigured, redisGet, redisSet } from "../shared/redis.mjs";

const KEY = "manga_finder:clearance";

export class State {
  constructor(file) {
    this.file = file;
  }

  async _read() {
    if (isRedisConfigured()) {
      try {
        const found = await redisGet(KEY);
        if (found) return found;
      } catch {
        // fall back to the file
      }
    }
    try {
      return existsSync(this.file) ? readFileSync(this.file, "utf8") : null;
    } catch {
      return null;
    }
  }

  /** The saved clearance state ({ cookies, user_agent, obtained_at, address }), or null. */
  async cookie() {
    const raw = await this._read();
    if (!raw) return null;
    try {
      const found = JSON.parse(raw);
      return found && typeof found === "object" && !Array.isArray(found) && found.cookies && Object.keys(found.cookies).length
        ? found : null;
    } catch {
      return null;
    }
  }

  async save(state) {
    const raw = JSON.stringify(state);
    let saved = false;
    if (isRedisConfigured()) {
      try {
        saved = await redisSet(KEY, raw, 24 * 3600 * 1000);
      } catch {
        saved = false;
      }
    }
    if (!saved) {
      try {
        mkdirSync(dirname(this.file), { recursive: true });
        writeFileSync(this.file, raw, "utf8");
      } catch {
        // ignore
      }
    }
  }
}
