import "server-only";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "./words";

/** The settings and the two sets of words (kit and this template) for a server component. */
export async function context() {
  const site = await getSite();
  return { site, t: wordsFor(site.language), w: myWords(site.language), lang: site.language };
}
