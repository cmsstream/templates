// What the header needs from the catalog. The server shell reads it on the server, the static build in the browser.
// Every call is cached by the catalog and is caught alone (a missing part never breaks a page).
import { channels, facets, list, performers } from "@/catalog";
import type { NavData } from "@/components/nav-data";
import { emptyNav } from "@/components/nav-data";
import type { Site } from "@/kit/cms";
import { spread } from "@/lib/format";

export async function loadNav(site: Site): Promise<NavData> {
  const [fac, ch, pf, vids] = await Promise.all([
    facets(site).catch(() => null), channels().catch(() => null), performers().catch(() => null), list(site).catch(() => null),
  ]);
  const tags = spread(fac?.tags ?? [], 60).map((tag) => ({ id: tag.id, name: tag.name }));
  return {
    ...emptyNav,
    chips: tags,
    panelTags: spread(fac?.tags ?? [], 12).map((tag) => ({ id: tag.id, name: tag.name })),
    channels: (ch?.items ?? []).slice(0, 8),
    performers: (pf?.items ?? []).slice(0, 8),
    videos: (vids?.items ?? []).slice(0, 4).map((v) => ({ id: v.id, name: v.name, cover: v.cover, minutes: v.minutes, channel: v.maker?.name ?? "" })),
    sorts: fac?.sorts ?? [],
  };
}
