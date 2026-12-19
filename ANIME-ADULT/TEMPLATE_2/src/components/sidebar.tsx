// The server build: the sidebar loads its data on the server. The static build uses sidebar-static.tsx (next.config.mjs).
import { context } from "@/lib/page";
import { loadSidebar, SidebarView } from "@/views/sidebar";

export async function Sidebar() {
  const { site } = await context();
  return <SidebarView site={site} data={await loadSidebar(site)} />;
}
