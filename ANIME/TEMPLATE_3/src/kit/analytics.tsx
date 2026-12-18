// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Cloudflare Web Analytics: counts the visits of this website. No cookies. The CMS makes the analytics site at
// Save and publish and sends its public token in the settings (site.analytics). The CMS reads the numbers each hour.
// Use in the root layout, at the end of <body>:  <WebAnalytics site={site} />
import type { Site } from "./cms";

export function WebAnalytics({ site }: { site: Site }) {
  const token = site.analytics?.token;
  if (!token) return null;
  return (
    <script
      defer
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token, spa: true })}
    />
  );
}
