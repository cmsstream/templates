// Search suggestions while typing: a few titles for the words of the visitor.
import { list } from "@/catalog";
import { getSite } from "@/kit/cms";

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return Response.json([]);
  try {
    const page = await list(await getSite(), { q, perPage: 6 });
    return Response.json(page.items.map((t) => ({ id: t.id, name: t.name, cover: t.cover, genre: t.genres[0] ?? "" })));
  } catch {
    return Response.json([]);
  }
}
