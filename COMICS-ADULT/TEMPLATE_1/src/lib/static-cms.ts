// Static build (ADR-002): next.config.mjs uses this file for "@/kit/cms" (it needs a server). The settings come from
// lib/static-site.ts. This is the same rule as in kit/cms.ts.
import type { Site } from "../kit/cms";

export type { Ad, Site } from "../kit/cms";

export const isHidden = (site: Site, catalog: string, id: string | number) =>
  (site.hidden ?? []).some((t) => t.catalog === catalog && t.id === String(id));
