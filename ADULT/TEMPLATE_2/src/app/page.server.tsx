import { getSite } from "@/kit/cms";
import { HomeView, loadHome } from "@/views/home";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const site = await getSite();
  return <HomeView site={site} data={await loadHome(site, await searchParams)} />;
}
