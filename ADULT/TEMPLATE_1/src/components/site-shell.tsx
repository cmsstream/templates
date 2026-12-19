// The server build: the shell runs on the server so that the header can show pictures from the catalog.
// The markup is in site-frame.tsx (the static build uses it too, see static-site.tsx).
import { SiteFrame } from "./site-frame";
import type { Site } from "@/kit/cms";
import { loadNav } from "@/lib/nav-load";

export async function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  return <SiteFrame site={site} nav={await loadNav(site)}>{children}</SiteFrame>;
}
