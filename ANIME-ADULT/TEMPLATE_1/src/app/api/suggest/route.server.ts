// Small answer for the search overlay: a few titles for the typed text.
import { list, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return Response.json([]);
  try {
    const page = await list(await getSite(), { q, perPage: 6 });
    return Response.json(page.items.map((t) => ({ id: t.id, name: t.name, year: t.year, cover: t.cover, href: pathOf(t) })));
  } catch {
    return Response.json([]);
  }
}
