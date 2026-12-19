"use client";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

/** The kit words (t), the words of this template (w) and the language, for client components. */
export function useWords() {
  const { t, language } = useSite();
  return { t, w: myWords(language), language };
}
