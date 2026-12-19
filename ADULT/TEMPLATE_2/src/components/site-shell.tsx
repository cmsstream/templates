// Server build: the frame of all pages. The catalog data of the frame is asked here and kept in memory by the catalog
// client. The static build uses components/static-site.tsx; both use views/shell.tsx.
import type { Site } from "@/kit/cms";
import { loadShell, ShellView } from "@/views/shell";

export async function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  return <ShellView site={site} data={await loadShell(site)}>{children}</ShellView>;
}
