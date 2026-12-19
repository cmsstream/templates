// The same pieces as `context()` of lib/page.ts, from the settings that are already known. Views use this, because
// they run on the server and in the browser (the static build, ADR-002).
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export const ctxOf = (site: Site) => ({ site, language: site.language, t: wordsFor(site.language), w: myWords(site.language) });
