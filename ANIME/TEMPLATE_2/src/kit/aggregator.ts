// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The aggregator route: a template written for an aggregator API keeps its code. Only its base address changes:
//   Anify:   https://api.anify.tv          →  /api/aggregator/anify
//   kitsune_replica: NEXT_PUBLIC_LOCAL_PROXY_URL    →  /api/aggregator/kitsune_replica
// Add src/app/api/aggregator/[...path]/route.ts:
//   export { aggregator as GET, aggregator as POST } from "@/kit/aggregator";
// This route sends the call to OUR server for that format (CMS → API links). The CMS writes the address in
// CMS_API_<FORMAT> and CMS_REPLICAS at Save and publish. The browser never sees the address.
import { NextResponse, type NextRequest } from "next/server";
import { replicasFromEnv } from "./replicas";

/** The address of our server for one format, or null. */
export function addressOf(format: string): string | null {
  const name = `CMS_API_${format.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`;
  const found = process.env[name] || replicasFromEnv().find((r) => r.format === format)?.url;
  return found ? found.replace(/\/+$/, "") : null;
}

export async function aggregator(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const [format, ...rest] = (await context.params).path ?? [];
  const base = format && /^[a-z0-9_-]+$/.test(format) ? addressOf(format) : null;
  if (!base) return NextResponse.json({ error: "Unknown API format." }, { status: 404 });
  const address = new URL(`${base}/${rest.map(encodeURIComponent).join("/")}`);
  request.nextUrl.searchParams.forEach((value, key) => address.searchParams.set(key, value));
  try {
    const response = await fetch(address, {
      method: request.method,
      body: request.method === "POST" ? await request.text() : undefined,
      headers: { "Content-Type": request.headers.get("content-type") ?? "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    return new NextResponse(await response.text(), {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") ?? "application/json",
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "The API does not answer." }, { status: 502 });
  }
}
