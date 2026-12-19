// Suggestions for the search panel (Ctrl+K). A new route of this template, it does not change the shared ones.
import { NextResponse, type NextRequest } from "next/server";
import { list } from "@/catalog";
import { getSite } from "@/kit/cms";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return NextResponse.json({ items: [] });
  try {
    const page = await list(await getSite(), { q, perPage: 8 });
    const items = page.items.map((t) => ({ id: t.id, name: t.name, cover: t.cover, year: t.year, kind: t.kind, country: t.country, count: t.count }));
    return NextResponse.json({ items }, { headers: { "Cache-Control": "private, max-age=60" } });
  } catch {
    return NextResponse.json({ items: [], down: true });
  }
}
