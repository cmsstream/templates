"use client";
// Static build (ADR-002): the library frame in the browser. The publishers of the drawer are loaded one time and kept
// while the visitor changes pages.
import { useEffect, useLayoutEffect, useState } from "react";
import { publishers, type Publisher } from "@/catalog";
import { Frame } from "@/components/lib/frame";
import { useSite } from "@/components/site-context";
import type { Site } from "@/kit/cms";
import { myWords } from "@/lib/words";

let kept: Publisher[] | null = null;

/** The same work as POSTER_SCRIPT: React does not run a script that it adds in the browser. */
function setPosterSize() {
  try {
    const size = Number(localStorage.getItem("lb:poster"));
    if (size >= 110 && size <= 260) document.documentElement.style.setProperty("--poster-w", `${size}px`);
  } catch { /* no storage: the default size stays */ }
}

export function StaticFrame({ children }: { children: React.ReactNode }) {
  const { site, t, language } = useSite();
  const [libraries, setLibraries] = useState<Publisher[] | null>(kept);
  useLayoutEffect(setPosterSize, []);
  useEffect(() => {
    if (kept) return;
    let current = true;
    publishers().then((found) => { kept = found; if (current) setLibraries(found); }, () => { if (current) setLibraries([]); });
    return () => { current = false; };
  }, []);
  return <Frame site={site as Site} t={t} w={myWords(language)} libraries={libraries}>{children}</Frame>;
}
