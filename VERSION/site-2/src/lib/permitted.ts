import { NextResponse } from "next/server";
import { getSite } from "@/kit/cms";
import { CACHE_HEADERS } from "@/lib/anilist";
import { forSite, SiteRefusal } from "@/lib/site-filter";

/** The answer of an AniList route, only if the CMS permits AniList for this website (server build). */
export async function permitted(data: unknown) {
  try {
    return NextResponse.json(forSite(await getSite(), data), { headers: CACHE_HEADERS });
  } catch (error) {
    if (!(error instanceof SiteRefusal)) throw error;
    const body = error.status === 403 ? { results: [], error: error.message } : { error: error.message };
    return NextResponse.json(body, { status: error.status });
  }
}
