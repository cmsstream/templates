import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "./words";

/** The two sets of words (kit and this template) and the language of a website. The views use it: no server needed. */
export function siteWords(site: Site) {
  return { t: wordsFor(site.language), w: myWords(site.language), lang: site.language };
}
