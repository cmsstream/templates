// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
import type { Metadata, MetadataRoute } from "next";
import { inkOn } from "./color";
import type { Site } from "./cms";

/** The metadata of all pages: name, description, icon, verification of the ad networks. */
export function siteMetadata(site: Site): Metadata {
  return {
    metadataBase: new URL(`https://${site.host}`),
    title: { default: site.name, template: `%s | ${site.name}` },
    description: site.description,
    icons: site.icon_url ? { icon: site.icon_url } : undefined,
    alternates: { canonical: "./" },
    openGraph: { siteName: site.name, type: "website", locale: site.language },
    other: {
      ...(site.age_group === "18" ? { rating: "adult" } : {}),
      ...Object.fromEntries((site.verify ?? []).filter((v) => v.kind === "meta").map((v) => [v.name, v.content])),
    },
  };
}

/** The metadata of a title page. */
export function titleMetadata(name: string, description: string | null | undefined, image: string | null | undefined): Metadata {
  const text = (description ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 160);
  return {
    title: name,
    description: text || undefined,
    openGraph: { title: name, description: text || undefined, images: image ? [image] : undefined, type: "video.tv_show" },
  };
}

/** JSON-LD of a title, for Google. Put it in <script type="application/ld+json">. */
export const titleJsonLd = (name: string, image?: string | null, description?: string | null, url?: string) =>
  JSON.stringify({
    "@context": "https://schema.org", "@type": "TVSeries", name, ...(image ? { image } : {}),
    ...(description ? { description: description.replace(/<[^>]+>/g, "").slice(0, 300) } : {}), ...(url ? { url } : {}),
  }).replace(/</g, "\\u003c");

export const robots = (site: Site): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/me", "/report"] },
  sitemap: `https://${site.host}/sitemap.xml`,
});

const SPACING = { compact: "0.22rem", normal: "0.25rem", relaxed: "0.29rem" };

/** The theme of the website from the CMS, as CSS variables (see theme.css). Put it on <html style>. */
export function themeStyle(site: Site) {
  const theme = site.theme;
  return {
    "--brand": site.color,
    "--brand-ink": inkOn(site.color),
    ...(theme && {
      "--kit-bg": theme.background,
      "--kit-surface": theme.surface,
      "--kit-text": theme.text,
      "--spacing": SPACING[theme.spacing] ?? SPACING.normal, // Tailwind 4: all p-*, m-*, gap-* use it
    }),
  } as React.CSSProperties;
}
