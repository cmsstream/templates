// The website as an app on the home screen (template with <link rel="manifest"> in its pages): the name, the colors and
// the icons of the website. The icons are files of the template (worker/app-icons.mjs), one set for each library logo.
import type { Site } from "../../kit/cms";

export const MANIFEST = "/manifest.webmanifest";

/** /app-icons/<logo>, for a logo of the library. "" for another icon. */
export function iconPath(site: Site): string {
  const logo = (site.icon_url ?? "").match(/\/([a-z0-9-]+)\.svg$/)?.[1];
  return logo ? `/app-icons/${logo}` : "";
}

/** has: the template has the PNG files of this logo. Without them: the logo of the CMS as it is. */
export function manifest(site: Site, has: boolean) {
  const icon = iconPath(site);
  const png = (name: string, size: number, purpose: string) => ({ src: `${icon}-${name}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });
  return {
    id: "/", start_url: "/", scope: "/", display: "standalone",
    name: site.name, short_name: site.name, description: site.description,
    lang: site.language, dir: site.language === "ar" ? "rtl" : "ltr",
    theme_color: site.color, background_color: site.theme?.background || (site.dark ? "#0b0b0f" : "#ffffff"),
    // The browser of an Android phone can tell the page that this app is installed (kit/install-button.tsx).
    related_applications: [{ platform: "webapp", url: `https://${site.host}${MANIFEST}` }],
    icons: has && icon ? [png("192", 192, "any"), png("512", 512, "any"), png("full-512", 512, "maskable")]
      : site.icon_url ? [{ src: site.icon_url, sizes: "any" }] : [],
  };
}

/** The iPhone reads these tags, not the icons of the manifest. */
export const appTags = (site: Site, escape: (text: string) => string) => [
  `<meta name="mobile-web-app-capable" content="yes"/>`,
  `<meta name="apple-mobile-web-app-capable" content="yes"/>`,
  `<meta name="apple-mobile-web-app-title" content="${escape(site.name)}"/>`,
  `<meta name="apple-mobile-web-app-status-bar-style" content="${site.dark ? "black" : "default"}"/>`,
  iconPath(site) ? `<link rel="apple-touch-icon" href="${iconPath(site)}-full-180.png"/>` : "",
];
