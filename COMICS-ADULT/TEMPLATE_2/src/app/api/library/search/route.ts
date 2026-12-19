// Instant search of the toolbar: a few series and publishers for the typed words (the same catalog as /search).
import { list, publishers } from "@/catalog";
import { getSite } from "@/kit/cms";

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  const empty = { series: [], publishers: [] };
  if (q.length < 2) return Response.json(empty);
  try {
    const site = await getSite();
    const [page, all] = await Promise.all([list(site, { q, perPage: 6 }).catch(() => null), publishers().catch(() => [])]);
    return Response.json({
      series: (page?.items ?? []).slice(0, 6).map((t) => ({ id: t.id, name: t.name, year: t.year, cover: t.cover, maker: t.maker?.name ?? "" })),
      publishers: all.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 4).map((p) => ({ id: p.id, name: p.name, image: p.image })),
    }, { headers: { "Cache-Control": "private, max-age=60" } });
  } catch {
    return Response.json(empty);
  }
}
