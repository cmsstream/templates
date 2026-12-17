import { NextResponse } from "next/server";
import { aniListAllowed, getSite } from "@/kit/cms";
import { CACHE_HEADERS } from "@/lib/anilist";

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

/** The answer of an AniList route, only if the CMS permits AniList for this website. */
export async function permitted(data: unknown) {
  const site = await getSite();
  if (!aniListAllowed(site)) {
    return NextResponse.json({ results: [], error: "The catalog is not available." }, { status: 403 });
  }
  const hidden = new Set(site.search?.hidden ?? []);
  const id = data && typeof data === "object" && "title" in data ? Number((data as { id?: unknown }).id) : NaN;
  if (hidden.has(id)) return NextResponse.json({ error: "Anime not found" }, { status: 404 });
  return NextResponse.json(hidden.size ? withoutHidden(data, hidden) : data, { headers: CACHE_HEADERS });
}
