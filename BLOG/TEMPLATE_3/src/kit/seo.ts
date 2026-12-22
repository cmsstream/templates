// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
import type { Metadata, MetadataRoute } from "next";
import { inkOn } from "./color";
import type { Site } from "./cms";
import { styleVariables } from "./styles";
import { wordsFor } from "./text";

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

const LIGHT = { background: "#ffffff", surface: "#f1f5f9", text: "#0f172a" };
const DARK = { background: "#0b0b0f", surface: "#17171d", text: "#f4f4f5" };

const lightness = (color: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** True if the colors of the CMS are a dark theme. The visitor switch then gives the light palette. */
export const mainIsDark = (site: Site) =>
  site.style ? styleVariables(site.style, site.color).style.mode === "dark" : lightness(site.theme?.background ?? DARK.background) < 0.5;

/** ADR-002: data-style, data-layout and data-tone for <html>. Nothing for a website without a style. */
export const styleAttributes = (site: Site): Record<string, string> =>
  site.style ? styleVariables(site.style, site.color).attributes : {};

const cssText = (text: string) => `"${text.replace(/\s+/g, " ").replace(/[\\"]/g, "\\$&")}"`;

/** The logo, the name (only without a logo) and the word "Loading" for the loading state (logo-loader.tsx). */
function loaderVariables(site: Site) {
  const logo = site.logo_url || site.icon_url;
  return {
    "--site-logo": logo ? `url(${cssText(logo)})` : "none",
    "--site-name": cssText(logo ? "" : site.name),
    "--site-loading": cssText(wordsFor(site.language).loading),
  };
}

/** The theme of the website from the CMS, as CSS variables (see theme.css). Put it on <html style>. */
export function themeStyle(site: Site) {
  if (site.style) return { ...styleVariables(site.style, site.color).vars, ...loaderVariables(site) } as React.CSSProperties;
  const main = site.theme ?? DARK;
  const other = mainIsDark(site) ? LIGHT : DARK;
  return {
    "--brand": site.color,
    "--brand-ink": inkOn(site.color),
    "--main-bg": main.background, "--main-surface": main.surface, "--main-text": main.text,
    "--other-bg": other.background, "--other-surface": other.surface, "--other-text": other.text,
    "--spacing": SPACING[site.theme?.spacing ?? "normal"] ?? SPACING.normal, // Tailwind 4: all p-*, m-*, gap-* use it
    ...loaderVariables(site),
  } as React.CSSProperties;
}
