// /random: a redirect to a real title. The title comes from a list of popular titles, on a random page of it.
import { redirect } from "next/navigation";
import { list } from "@/catalog";
import { getSite } from "@/kit/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  const site = await getSite();
  const page = 1 + Math.floor(Math.random() * 6);
  const found = await list(site, { sort: "popular", page, perPage: 30 }).catch(() => null)
    ?? await list(site, { sort: "popular", page: 1, perPage: 30 }).catch(() => null);
  const items = found?.items ?? [];
  const pick = items[Math.floor(Math.random() * items.length)];
  redirect(pick ? `/title/${pick.id}` : "/search");
}
