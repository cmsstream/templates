"use client";
// Static build (ADR-002): the links and the search forms of the template are plain links (the server build loads a new page
// for each one). Here a click changes the page without a page load, so the sidebar, the menu and the age answer stay.
// Only addresses that the static build can show are changed. Others (a title from the home page) load as before.
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const STATIC_PAGES = new Set(["/", "/series", "/genres", "/years", "/search", "/me", "/legal", "/report"]);
/** The pages that have one exported file for all values: two addresses of the same kind use the same page. */
const kindOf = (path: string) =>
  /^\/title\/[^/]+\/[^/]+\/?$/.test(path) ? "episode" : /^\/title\/[^/]+\/?$/.test(path) ? "title"
    : /^\/genre\/[^/]+\/?$/.test(path) ? "genre" : /^\/year\/[^/]+\/?$/.test(path) ? "year" : "";
const clean = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

export function SoftLinks() {
  const router = useRouter();
  useEffect(() => {
    /** How to go to this address without a page load, or "" (the browser does it). */
    const way = (url: URL) => {
      if (url.origin !== window.location.origin) return "";
      const here = clean(window.location.pathname), to = clean(url.pathname);
      // Only a #: the history entry is made here (Next.js ignores a Back to an entry that the browser made alone), then scroll.
      if (to === here && url.search === window.location.search) return url.hash && url.hash !== window.location.hash ? "hash" : "";
      if (STATIC_PAGES.has(to)) return "router";
      return kindOf(to) && kindOf(to) === kindOf(here) ? "history" : "";
    };
    const go = (url: URL, how: string) => {
      const target = `${url.pathname}${url.search}${url.hash}`;
      if (how === "router") router.push(target);
      else if (how === "hash") {
        window.history.pushState(null, "", target);
        document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView();
      } else {
        window.history.pushState(null, "", target); // the page stays, its address changes
        if (!url.hash) window.scrollTo(0, 0);
      }
    };
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download") || link.getAttribute("aria-disabled")) return;
      const url = new URL(link.href);
      const how = way(url);
      if (!how) return;
      event.preventDefault();
      go(url, how);
    };
    const submit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement;
      if (event.defaultPrevented || form.method !== "get" || (form.target && form.target !== "_self")) return;
      const url = new URL(form.action);
      if (!STATIC_PAGES.has(clean(url.pathname)) || url.origin !== window.location.origin) return;
      const values = new URLSearchParams();
      for (const [key, value] of new FormData(form)) if (typeof value === "string") values.append(key, value);
      url.search = values.toString();
      event.preventDefault();
      go(url, "router");
    };
    document.addEventListener("click", click);
    document.addEventListener("submit", submit);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("submit", submit);
    };
  }, [router]);
  return null;
}
