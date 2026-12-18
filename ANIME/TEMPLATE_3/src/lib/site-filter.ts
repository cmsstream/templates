// The rules of the CMS for the catalog answers, shared by the two builds (ADR-002): the server routes
// (lib/permitted.ts) and the static build (lib/static-api.ts). Pure code: it runs on the server and in the browser.
import type { Site } from "@/kit/cms";

export class SiteRefusal extends Error {
  constructor(public status: 403 | 404, message: string) {
    super(message);
  }
}

/** Remove the titles that the admin hid in the CMS (takedown), at any depth of the answer. */
function withoutHidden(value: unknown, hidden: Set<number>): unknown {
  if (Array.isArray(value)) {
    return value
      .filter((item) => !(item && typeof item === "object" && "title" in item && hidden.has(Number((item as { id?: unknown }).id))))
      .map((item) => withoutHidden(item, hidden));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutHidden(item, hidden)]));
  }
  return value;
}

/** The answer for this website: the catalog must be permitted, and the hidden titles go away. */
export function forSite<T>(site: Site, data: T): T {
  if (site.search?.api !== "anilist") throw new SiteRefusal(403, "The catalog is not available.");
  const hidden = new Set(site.search.hidden ?? []);
  const id = data && typeof data === "object" && "title" in data ? Number((data as { id?: unknown }).id) : NaN;
  if (hidden.has(id)) throw new SiteRefusal(404, "Anime not found");
  return (hidden.size ? withoutHidden(data, hidden) : data) as T;
}
