"use client";
// Static build (ADR-002): load the settings of this domain, put the style on <html>, then show the pages.
import { useEffect, useState } from "react";
import type { Site } from "@/kit/cms";
import { styleAttributes, themeStyle } from "@/kit/seo";
import { loadSite } from "@/lib/static-site";
import { SiteShell } from "@/components/site-shell";

/** Like the server layout: lang, dir, the CSS variables and data-style/-layout/-tone on <html>. */
function applyToPage(site: Site) {
  const html = document.documentElement;
  html.lang = site.language;
  html.dir = site.language === "ar" ? "rtl" : "ltr";
  for (const [name, value] of Object.entries(themeStyle(site) as Record<string, string>)) html.style.setProperty(name, String(value));
  for (const [name, value] of Object.entries(styleAttributes(site))) html.setAttribute(name, value);
  if (!document.title.trim()) document.title = site.name;
  let theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!theme) {
    theme = Object.assign(document.createElement("meta"), { name: "theme-color" });
    document.head.append(theme);
  }
  theme.content = site.color;
  // Cloudflare Web Analytics: a script that React adds in the browser does not run, thus it is added here.
  const token = site.analytics?.token;
  if (token && !document.querySelector("script[data-cf-beacon]")) {
    const beacon = Object.assign(document.createElement("script"), { defer: true, src: "https://static.cloudflareinsights.com/beacon.min.js" });
    beacon.setAttribute("data-cf-beacon", JSON.stringify({ token, spa: true }));
    document.body.append(beacon);
  }
}

export function StaticSite({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState<Site | null>(null);
  const [failed, setFailed] = useState("");

  useEffect(() => {
    loadSite()
      .then((found) => {
        applyToPage(found);
        setSite(found);
      })
      .catch((error: Error) => setFailed(error.message));
  }, []);

  if (failed) {
    return (
      <main role="alert" className="min-h-screen grid place-items-center p-6 text-center">
        <p>{failed} Try again in a few minutes.</p>
      </main>
    );
  }
  if (!site) return <div className="min-h-screen" aria-busy="true" />;
  return <SiteShell site={site}>{children}</SiteShell>;
}
