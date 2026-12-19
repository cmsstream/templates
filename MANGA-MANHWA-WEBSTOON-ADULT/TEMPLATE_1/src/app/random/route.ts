import { list, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";

export const dynamic = "force-dynamic";

/** /random: a title from one of the first pages of the popular list. If the catalog does not answer: the home page. */
export async function GET() {
  let target = "/";
  try {
    const page = await list(await getSite(), { sort: "popular", page: 1 + Math.floor(Math.random() * 30), perPage: 50 });
    const found = page.items[Math.floor(Math.random() * page.items.length)];
    if (found) target = pathOf(found);
  } catch {
    // the catalog is down
  }
  return new Response(null, { status: 307, headers: { Location: target, "Cache-Control": "no-store" } });
}
