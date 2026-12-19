import { list, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";

/** One title at random from the popular pages. The visitor goes to its page. */
export async function GET() {
  let target = "/";
  try {
    const page = await list(await getSite(), { sort: "popular", perPage: 50, page: 1 + Math.floor(Math.random() * 8) });
    const pick = page.items[Math.floor(Math.random() * page.items.length)];
    if (pick) target = pathOf(pick);
  } catch {
    // the catalog does not answer: the front page opens
  }
  return new Response(null, { status: 307, headers: { Location: target, "Cache-Control": "no-store" } });
}
