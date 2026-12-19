"use client";
import { useMemo } from "react";
import { useSite } from "@/components/site-context";
import { textFor } from "./words";

/** All the words (kit and template) for client components. */
export function useT() {
  const { language } = useSite();
  return useMemo(() => ({ t: textFor(language), language }), [language]);
}
