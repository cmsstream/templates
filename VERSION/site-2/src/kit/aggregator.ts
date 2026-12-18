// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Compatibility profiles: a template written for an aggregator API keeps its code. Only its base address changes:
//   Anify:   https://api.anify.tv          →  /api/aggregator/anify
//   Kitsune: NEXT_PUBLIC_LOCAL_PROXY_URL    →  /api/aggregator/kitsune
// Add src/app/api/aggregator/[...path]/route.ts:
//   export { aggregator as GET, aggregator as POST } from "@/kit/aggregator";
// The CMS answers in the same format, with licensed sources only (CMS/docs/research/AGGREGATOR_CONTRACTS.md).
import { NextResponse, type NextRequest } from "next/server";
import { hostOf } from "./cms";

const PROFILES = new Set(["anify", "kitsune", "consumet", "aniwatch", "miruro", "anivexa", "kuhi"]);

export async function aggregator(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const path = (await context.params).path ?? [];
  if (!PROFILES.has(path[0])) return NextResponse.json({ error: "Unknown profile." }, { status: 404 });
  const address = new URL(`/api/compat/${path.map(encodeURIComponent).join("/")}`, process.env.CMS_URL);
  request.nextUrl.searchParams.forEach((value, key) => address.searchParams.set(key, value));
  address.searchParams.set("site", hostOf(request.headers));
  try {
    const response = await fetch(address, {
      method: request.method,
      body: request.method === "POST" ? await request.text() : undefined,
      headers: { Authorization: `Bearer ${process.env.CMS_KEY}`, "Content-Type": "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    return new NextResponse(await response.text(), {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "private, max-age=60" },
    });
  } catch {
    return NextResponse.json({ error: "The platform does not answer." }, { status: 500 });
  }
}
