// Instant search panel: a few series and publishers for the typed words. Small answer, never an error page.
import { NextResponse, type NextRequest } from "next/server";
import { list, publishers } from "@/catalog";
import { getSite } from "@/kit/cms";

export type Suggestions = {
  series: { id: string; name: string; cover: string; maker: string }[];
  publishers: { id: string; name: string; image: string }[];
};

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 60);
  const empty: Suggestions = { series: [], publishers: [] };
  if (q.length < 2) return NextResponse.json(empty);
  try {
    const site = await getSite();
    const [found, houses] = await Promise.all([list(site, { q, perPage: 6 }).catch(() => null), publishers(1).catch(() => [])]);
    const low = q.toLowerCase();
    return NextResponse.json({
      series: (found?.items ?? []).map((t) => ({ id: t.id, name: t.name, cover: t.cover, maker: t.maker?.name ?? "" })),
      publishers: houses.filter((p) => p.name.toLowerCase().includes(low)).slice(0, 3).map((p) => ({ id: p.id, name: p.name, image: p.image })),
    } satisfies Suggestions, { headers: { "Cache-Control": "private, max-age=60" } });
  } catch {
    return NextResponse.json(empty);
  }
}
