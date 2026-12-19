import type { Labels } from "@/components/poster-card";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

/** The words of one website, for server components. */
export const labelsFor = (site: Site): Labels => ({ t: wordsFor(site.language), w: myWords(site.language), language: site.language });
