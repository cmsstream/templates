"use client";
// Static build (ADR-002): next.config.mjs uses this file for "@/components/sidebar". The data comes from the browser.
// The widgets are the same on all pages, thus they load once: a change of page shows the same lists at once.
import { useEffect, useState } from "react";
import { useSite } from "@/components/site-context";
import type { Site } from "@/kit/cms";
import { loadSidebar, SidebarSkeleton, SidebarView, type SidebarData } from "@/views/sidebar";

let kept: { host: string; data: SidebarData } | null = null;
let running: { host: string; promise: Promise<SidebarData> } | null = null;

function ask(site: Site) {
  if (running?.host !== site.host) {
    const promise = loadSidebar(site).then((data) => {
      // A list that failed is empty: do not keep it, the next page tries again.
      if (data.genres.length || data.top.length) kept = { host: site.host, data };
      return data;
    });
    running = { host: site.host, promise };
    promise.finally(() => { if (running?.promise === promise) running = null; });
  }
  return running!.promise;
}

export function Sidebar() {
  const site = useSite().site as Site;
  const [data, setData] = useState<SidebarData | undefined>(kept?.host === site.host ? kept.data : undefined);
  useEffect(() => {
    if (kept?.host === site.host) return;
    let current = true;
    ask(site).then((found) => { if (current) setData(found); });
    return () => { current = false; };
  }, [site]);
  return data ? <SidebarView site={site} data={data} /> : <SidebarSkeleton />;
}
