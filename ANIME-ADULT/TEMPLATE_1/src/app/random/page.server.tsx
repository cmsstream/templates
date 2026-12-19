import { redirect } from "next/navigation";
import { list, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";

export const metadata = { robots: { index: false } };

/** Opens a real title: a random page of the popular list, then a random title of it. */
export default async function Random() {
  const site = await getSite();
  const page = await list(site, { sort: "popular", page: 1 + Math.floor(Math.random() * 6), perPage: 30 }).catch(() => null);
  const pick = page?.items[Math.floor(Math.random() * page.items.length)];
  redirect(pick ? pathOf(pick) : "/browse");
}
