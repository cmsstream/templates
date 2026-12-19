import { getSite } from "@/kit/cms";
import type { Params } from "@/lib/params";
import { HomeView, loadHome } from "@/views/home";

export default async function Home({ searchParams }: { searchParams: Promise<Params> }) {
  const site = await getSite();
  return <HomeView site={site} data={await loadHome(site, await searchParams)} />;
}
