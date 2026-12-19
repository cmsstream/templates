import Link from "@/components/link";
import { CatalogDown, details, type Details } from "@/catalog";
import type { Labels } from "@/components/poster-card";
import type { Site } from "@/kit/cms";

/** One title with its episodes: the details, null (unknown or hidden: use notFound()) or "down" (the catalog does not answer). */
export async function loadWatch(site: Site, id: string): Promise<Details | null | "down"> {
  try {
    return await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return "down";
  }
}

/** The note when the catalog does not answer; `to` is the address to try again. */
export function WatchDown({ labels, to }: { labels: Labels; to: string }) {
  return (
    <div className="mx-auto grid max-w-xl place-items-center gap-4 rounded-2xl border p-10 text-center">
      <h1 className="text-2xl font-bold">{labels.t.details}</h1>
      <p role="alert">{labels.t.noCatalog}</p>
      <Link href={to} className="kit-button">{labels.t.retry}</Link>
    </div>
  );
}
