"use client";
import { createContext, useContext } from "react";
import type { Ad } from "@/kit/cms";
import { wordsFor, type Words } from "@/kit/text";

type SiteValue = { ads: Ad[]; t: Words; language: string };

const SiteContext = createContext<SiteValue>({ ads: [], t: wordsFor("en"), language: "en" });

/** The ads and the texts of the website, for client components. */
export function SiteProvider({ ads, language, children }: { ads?: Ad[]; language: string; children: React.ReactNode }) {
  return <SiteContext.Provider value={{ ads: ads ?? [], t: wordsFor(language), language }}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
