import { getSite } from "@/kit/cms";
import { HomeView, loadHome } from "@/views/home";

export default async function Home() {
  const site = await getSite();
  return <HomeView site={site} data={await loadHome(site)} />;
}
