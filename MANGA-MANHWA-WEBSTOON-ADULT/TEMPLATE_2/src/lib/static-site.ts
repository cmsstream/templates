// Static build (ADR-002): the settings of this website, in the browser. The Worker of Cloudflare puts them in the
// page (window.__SITE__); without it, the browser asks the public settings of the CMS for this domain.
// On this computer (localhost), ?site=<domain> selects the website to show.
import type { Site } from "@/kit/cms";
import { withVisitorLanguage } from "@/kit/language";

let loading: Promise<Site> | null = null;

export function siteHost() {
  const { hostname, search } = window.location;
  const local = hostname === "localhost" || hostname === "127.0.0.1";
  return (local && new URLSearchParams(search).get("site")) || hostname;
}

export function loadSite(): Promise<Site> {
  loading ??= (async () => {
    const injected = (window as unknown as { __SITE__?: Site }).__SITE__;
    if (injected) return withVisitorLanguage(injected);
    const cms = (process.env.NEXT_PUBLIC_CMS_URL || "").replace(/\/+$/, "");
    const answer = await fetch(`${cms}/api/catalog/public/site?site=${encodeURIComponent(siteHost())}`);
    if (!answer.ok) throw new Error(`The website does not answer (${answer.status}).`);
    return withVisitorLanguage((await answer.json()) as Site);
  })();
  loading.catch(() => (loading = null)); // a later page may try again
  return loading;
}
