// The settings of the blog, from the Worker (window.__SITE__), in the language of the visitor.
import type { Site } from "@/kit/cms";
import { withVisitorLanguage } from "@/kit/language";
import { styleAttributes, themeStyle } from "@/kit/seo";
import { wordsFor, type Words } from "@/kit/text";
import { blogData } from "@/lib/page-data";

export async function loadSite(): Promise<Site | null> {
  const found = (window as unknown as { __SITE__?: Site }).__SITE__;
  return found ? withVisitorLanguage(found) : null;
}

/** The colors and the style on <html>, and the visit count of Cloudflare (a script that React adds does not run). */
export function applyToPage(site: Site) {
  const html = document.documentElement;
  html.lang = site.language;
  html.dir = site.language === "ar" ? "rtl" : "ltr";
  for (const [name, value] of Object.entries(themeStyle(site) as Record<string, string>)) html.style.setProperty(name, String(value));
  for (const [name, value] of Object.entries(styleAttributes(site))) html.setAttribute(name, value);
  const token = site.analytics?.token;
  if (token && !document.querySelector("script[data-cf-beacon]")) {
    const beacon = Object.assign(document.createElement("script"), { defer: true, src: "https://static.cloudflareinsights.com/beacon.min.js" });
    beacon.setAttribute("data-cf-beacon", JSON.stringify({ token }));
    document.body.append(beacon);
  }
}

/** The words that the Worker wrote in the language of the blog change to the language of the visitor. The posts do not change. */
export function translatePage(site: Site) {
  if (site.language === site.content_language) return;
  const words = blogData().words, own = words[site.language] ?? words.en, kit = wordsFor(site.language);
  const dir = site.language === "ar" ? "rtl" : "ltr";
  const page = document.getElementById("kit-seo");
  const show = (element: HTMLElement, text: string | undefined) => {
    if (!text || element.closest("#cms-post")) return;
    element.textContent = text;
    element.lang = site.language;
    element.dir = dir;
  };
  page?.querySelectorAll<HTMLElement>("[data-w]").forEach((e) => show(e, own[e.dataset.w!]?.replace("{n}", e.dataset.n ?? "")));
  page?.querySelectorAll<HTMLElement>("[data-k]").forEach((e) => show(e, kit[e.dataset.k as keyof Words]));
  page?.querySelectorAll<HTMLElement>("[data-label]").forEach((e) => e.setAttribute("aria-label", own[e.dataset.label!] ?? ""));
  const format = new Intl.DateTimeFormat(site.language, { dateStyle: "long", timeZone: "UTC" });
  page?.querySelectorAll<HTMLTimeElement>("time[data-date]").forEach((e) => show(e, format.format(new Date(e.dateTime))));
}
