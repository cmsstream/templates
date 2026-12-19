import { context } from "@/lib/context";
import { HomeView, loadHome } from "@/views/home";

/** Dashboard: shelves with horizontal rows. A shelf with no data is left out, one failing shelf does not break the page. */
export default async function Home() {
  const { site } = await context();
  return <HomeView site={site} data={await loadHome(site)} />;
}
