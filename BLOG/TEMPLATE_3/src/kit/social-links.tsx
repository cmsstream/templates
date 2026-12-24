"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The social profiles of the website (CMS → website → "Social media"): one icon for each address, in the footer.
// No address in the CMS: nothing on the page. The icons are the ones of the share list (share-menu.tsx).
import type { Site } from "./cms";
import { NETWORKS } from "./share";
import { Tile } from "./share-menu";

/** The order of the icons. */
const ORDER = ["facebook", "tiktok", "discord", "youtube", "instagram", "x"] as const;

export function SocialLinks({ site, className = "" }: { site: Site; className?: string }) {
  const found = ORDER.filter((id) => site.social?.[id]);
  if (!found.length) return null;
  return (
    <div role="group" aria-label={site.name} className={`kit-share kit-social ${className}`}>
      {found.map((id) => {
        const name = NETWORKS.find((network) => network.id === id)?.name;
        return (
          <a key={id} className="kit-social-link" href={site.social?.[id]} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
            <Tile id={id} />
          </a>
        );
      })}
    </div>
  );
}
