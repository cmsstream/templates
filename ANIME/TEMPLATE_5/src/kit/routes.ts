// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// src/app/api/report/route.ts:   export { report as POST } from "@/kit/routes";
// src/app/api/country/route.ts:  export { country as GET } from "@/kit/routes";
// src/app/health/route.ts:       export { health as GET } from "@/kit/routes";
import { NextResponse, type NextRequest } from "next/server";
import { hostOf } from "./cms";

/** A report of a visitor goes directly to the CMS. */
export async function report(request: NextRequest) {
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return NextResponse.json({ error: "failed" }, { status: 403 });
  const body = await request.text();
  if (body.length > 10_000) return NextResponse.json({ error: "failed" }, { status: 413 });
  const address = new URL("/api/catalog/report", process.env.CMS_URL);
  address.searchParams.set("site", hostOf(request.headers));
  try {
    const response = await fetch(address, {
      method: "POST", body, cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: {
        "Content-Type": "application/json", Authorization: `Bearer ${process.env.CMS_KEY}`,
        "X-Visitor-IP": request.headers.get("x-visitor-ip") ?? "",
      },
    });
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 503 });
  }
}

/** The country of the visitor (from the Cloudflare Worker), for the ads of some countries. */
export const country = (request: NextRequest) =>
  NextResponse.json({ country: request.headers.get("x-visitor-country") ?? "" }, { headers: { "Cache-Control": "no-store" } });

export const health = () => new NextResponse("ok");
