// The HTML of a static page, written for one website and one page (ADR-002 §6.1). Plain string edits of the exported
// HTML (it is small): the same code runs on Cloudflare and in the Node tests.
import type { Site } from "../../kit/cms";
import { styleAttributes, themeStyle } from "../../kit/seo";
import { wordsFor } from "../../kit/text";
import { appTags } from "./app";
import { nameOf, plain, type Title } from "./catalog";

export type PageInfo = {
  title: string; description: string; canonical: string; image?: string; noindex?: boolean;
  type?: string; // Open Graph: "website" without it
  jsonLd?: object[]; content: string; // content: the main text and links (Google reads them before the app starts)
};

export const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
export const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** The <html> attributes of the website: lang, dir, the style (CSS variables) and data-style/-layout/-tone. */
function htmlAttributes(site: Site) {
  const style = Object.entries(themeStyle(site) as Record<string, string>).map(([k, v]) => `${k}:${v}`).join(";");
  const attrs: Record<string, string> = {
    lang: site.language, dir: site.language === "ar" ? "rtl" : "ltr", style, ...styleAttributes(site),
  };
  return Object.entries(attrs).map(([k, v]) => ` ${k}="${escape(String(v))}"`).join("");
}

/** The exported page + the settings, the head tags and the content of this page. */
export function writePage(html: string, site: Site, page: PageInfo): string {
  const url = `https://${site.host}${page.canonical}`;
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}"/>`,
    `<link rel="canonical" href="${escape(url)}"/>`,
    page.noindex ? `<meta name="robots" content="noindex"/>` : "",
    `<meta name="theme-color" content="${escape(site.color)}"/>`,
    site.icon_url ? `<link rel="icon" href="${escape(site.icon_url)}"/>` : "",
    ...(html.includes('rel="manifest"') ? appTags(site, escape) : []),
    `<meta property="og:site_name" content="${escape(site.name)}"/>`,
    `<meta property="og:title" content="${escape(page.title)}"/>`,
    `<meta property="og:description" content="${escape(page.description)}"/>`,
    `<meta property="og:url" content="${escape(url)}"/>`,
    `<meta property="og:type" content="${page.type ?? "website"}"/>`,
    page.image ? `<meta property="og:image" content="${escape(page.image)}"/>` : "",
    `<meta name="twitter:card" content="${page.image ? "summary_large_image" : "summary"}"/>`,
    site.age_group === "18" ? `<meta name="rating" content="adult"/>` : "",
    ...(site.verify ?? []).filter((v) => v.kind === "meta").map((v) => `<meta name="${escape(v.name)}" content="${escape(v.content)}"/>`),
    ...(page.jsonLd ?? []).map((data) => `<script type="application/ld+json">${json(data)}</script>`),
    // The app reads the settings here (components/static-site.tsx): no second request.
    `<script>window.__SITE__=${json(site)}</script>`,
  ].filter(Boolean).join("");
  return html
    .replace(/<html[^>]*>/, `<html${htmlAttributes(site)}>`)
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace("<head>", () => `<head>${head}`) // a function: a title can have "$&"
    .replace(/<div id="kit-seo"[^>]*><\/div>/, (slot) => slot.replace("></div>", () => `>${page.content}</div>`));
}

export const breadcrumb = (site: Site, items: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `https://${site.host}${path}` })),
});

const links = (titles: Title[]) =>
  `<ul>${titles.map((t) => `<li><a href="/anime/${t.id}">${escape(nameOf(t))}</a></li>`).join("")}</ul>`;

export function homePage(site: Site, titles: Title[]): PageInfo {
  return {
    title: site.name, description: clip(site.description, 160), canonical: "/",
    jsonLd: [{
      "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: `https://${site.host}/`,
      potentialAction: { "@type": "SearchAction", target: `https://${site.host}/search?q={query}`, "query-input": "required name=query" },
    }],
    content: `<h1>${escape(site.name)}</h1><p>${escape(site.description)}</p>${links(titles)}`,
  };
}

export function titlePage(site: Site, title: Title): PageInfo {
  const t = wordsFor(site.language);
  const name = nameOf(title);
  const text = plain(title.description);
  const count = title.nextAiringEpisode ? title.nextAiringEpisode.episode - 1 : title.episodes ?? 0;
  const episodes = Array.from({ length: Math.min(count, 50) }, (_, i) => i + 1)
    .map((n) => `<li><a href="/anime/watch?anime=${title.id}&amp;ep=${n}">${escape(`${t.episode} ${n}`)}</a></li>`).join("");
  return {
    title: `${name} | ${site.name}`, description: clip(text || name, 160), canonical: `/anime/${title.id}`,
    image: title.coverImage?.extraLarge || title.coverImage?.large || title.bannerImage || undefined,
    noindex: count === 0,
    jsonLd: [
      { "@context": "https://schema.org", "@type": "TVSeries", name, url: `https://${site.host}/anime/${title.id}`,
        ...(text ? { description: clip(text, 300) } : {}), ...(title.coverImage?.extraLarge ? { image: title.coverImage.extraLarge } : {}),
        ...(title.genres?.length ? { genre: title.genres } : {}), ...(count ? { numberOfEpisodes: count } : {}) },
      breadcrumb(site, [[site.name, "/"], [name, `/anime/${title.id}`]]),
    ],
    content: `<h1>${escape(name)}</h1><p>${escape(text)}</p>`
      + (title.genres?.length ? `<p>${escape(t.genres)}: ${escape(title.genres.join(", "))}</p>` : "")
      + (episodes ? `<h2>${escape(t.episodes)}</h2><ul>${episodes}</ul>` : ""),
  };
}

export function episodePage(site: Site, title: Title, episode: number): PageInfo {
  const t = wordsFor(site.language);
  const name = nameOf(title);
  const label = `${name} – ${t.episode} ${episode}`;
  const nav = [
    episode > 1 ? `<a href="/anime/watch?anime=${title.id}&amp;ep=${episode - 1}">${escape(`${t.episode} ${episode - 1}`)}</a>` : "",
    `<a href="/anime/${title.id}">${escape(name)}</a>`,
    `<a href="/anime/watch?anime=${title.id}&amp;ep=${episode + 1}">${escape(`${t.episode} ${episode + 1}`)}</a>`,
  ].filter(Boolean).join(" ");
  return {
    title: `${label} | ${site.name}`, description: clip(`${t.watch}: ${label}. ${plain(title.description)}`, 160),
    canonical: `/anime/watch?anime=${title.id}&ep=${episode}`,
    image: title.bannerImage || title.coverImage?.extraLarge || undefined,
    jsonLd: [
      { "@context": "https://schema.org", "@type": "TVEpisode", name: label, episodeNumber: episode,
        partOfSeries: { "@type": "TVSeries", name, url: `https://${site.host}/anime/${title.id}` } },
      breadcrumb(site, [[site.name, "/"], [name, `/anime/${title.id}`], [`${t.episode} ${episode}`, `/anime/watch?anime=${title.id}&ep=${episode}`]]),
    ],
    content: `<h1>${escape(label)}</h1><p>${nav}</p>`,
  };
}

/** Pages that Google must not index (search results, lists, the report form). */
export function otherPage(site: Site, path: string, noindex: boolean): PageInfo {
  return { title: site.name, description: clip(site.description, 160), canonical: path, noindex, content: "" };
}

export function robotsTxt(site: Site) {
  return ["User-agent: *", "Allow: /", "Disallow: /search", "Disallow: /me", "Disallow: /report", "Disallow: /api/",
    `Sitemap: https://${site.host}/sitemap.xml`, ""].join("\n");
}

export function sitemapXml(site: Site, titles: Title[], more: string[] = []) {
  const urls = ["/", ...titles.map((t) => `/anime/${t.id}`), ...more];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + urls.map((u) => `<url><loc>https://${escape(site.host)}${u}</loc></url>`).join("\n") + "\n</urlset>\n";
}
