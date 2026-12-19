import "@/lib/server-only";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

/** What every server page needs: the settings of the website and the words (kit words `t`, own words `w`). */
export async function context() {
  const site = await getSite();
  return { site, language: site.language, t: wordsFor(site.language), w: myWords(site.language) };
}
export type Ctx = Awaited<ReturnType<typeof context>>;
