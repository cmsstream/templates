"use client";
import { createContext, useContext } from "react";
import type { Ad, Site } from "@/kit/cms";
import { wordsFor, type Words } from "@/kit/text";
import { myWords, type MyWords } from "@/lib/words";

type SiteValue = { ads: Ad[]; t: Words; w: MyWords; language: string; site: Site | null };

const SiteContext = createContext<SiteValue>({ ads: [], t: wordsFor("en"), w: myWords("en"), language: "en", site: null });

/** The settings, the ads and the texts of the website, for client components (both builds, ADR-002). */
export function SiteProvider({ site, children }: { site: Site; children: React.ReactNode }) {
  return (
    <SiteContext.Provider value={{ ads: site.ads ?? [], t: wordsFor(site.language), w: myWords(site.language), language: site.language, site }}>
      {children}
    </SiteContext.Provider>
  );
}

export const useSite = () => useContext(SiteContext);
