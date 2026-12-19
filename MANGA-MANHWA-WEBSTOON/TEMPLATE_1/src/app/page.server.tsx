import { getSite } from "@/kit/cms";
import { HomeView, loadHome } from "@/views/home";

export default async function Home({ searchParams }: { searchParams: Promise<{ genre?: string }> }) {
  const site = await getSite();
  const { genre = "" } = await searchParams;
  return <HomeView site={site} data={await loadHome(site, genre)} />;
}
