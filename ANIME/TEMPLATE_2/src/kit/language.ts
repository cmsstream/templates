// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The display language of the visitor (static build): 1. the choice in the menu (language-menu.tsx), 2. the languages of
// the browser, 3. the country, 4. English. Search engines get the default language of the website (CMS): each page has one
// address, thus Google keeps it in one language.
import type { Site } from "./cms";

/** The languages of text.ts, each with its own name. */
export const LANGUAGES: Record<string, string> = {
  en: "English", fr: "Français", ar: "العربية", de: "Deutsch", nl: "Nederlands", sv: "Svenska", da: "Dansk", nb: "Norsk",
  fi: "Suomi", es: "Español", pt: "Português", it: "Italiano", ru: "Русский", pl: "Polski", tr: "Türkçe",
};
export const LANGUAGE_KEY = "lang"; // localStorage: only the choice of the visitor, never the automatic language

const COUNTRIES: Record<string, string> = {
  fr: "FR BE LU MC SN CI ML BF NE TG BJ GN CM GA CG CD MG HT",
  ar: "TN DZ MA LY EG SD SA AE QA KW BH OM YE IQ JO LB SY PS MR",
  de: "DE AT CH LI", nl: "NL SR", sv: "SE", da: "DK", nb: "NO", fi: "FI",
  es: "ES MX AR CO PE VE CL EC GT CU BO DO HN PY SV NI CR PA UY PR GQ",
  pt: "PT BR AO MZ CV GW ST", it: "IT SM VA", ru: "RU BY KZ KG", pl: "PL", tr: "TR",
};

const has = (code: string) => Object.hasOwn(LANGUAGES, code);
const BOT = /bot|crawl|spider|slurp|inspectiontool|google-read-aloud|facebookexternalhit|mediapartners/i;
export const isBot = (agent: string) => BOT.test(agent);

/** The first language of the browser that the templates have ("pt-BR" gives pt, "no" and "nn" give nb). */
export function fromBrowser(languages: readonly string[]): string | undefined {
  return languages.map((tag) => tag.toLowerCase().split("-")[0]).map((code) => (code === "no" || code === "nn" ? "nb" : code)).find(has);
}

export const fromCountry = (country: string): string | undefined =>
  Object.keys(COUNTRIES).find((code) => COUNTRIES[code].split(" ").includes(country.toUpperCase()));

const read = (key: string, store: () => Storage) => {
  try {
    return store().getItem(key) ?? "";
  } catch {
    return ""; // no storage
  }
};

async function country(): Promise<string> {
  try {
    const answer = await fetch("/api/country", { signal: AbortSignal.timeout(1500) }); // the Worker
    return answer.ok ? String((await answer.json()).country ?? "") : "";
  } catch {
    return "";
  }
}

async function visitorLanguage(site: Site): Promise<string> {
  if (isBot(navigator.userAgent)) return site.language;
  const saved = read(LANGUAGE_KEY, () => localStorage);
  if (has(saved)) return saved;
  return fromBrowser(navigator.languages ?? [navigator.language]) ?? fromCountry(await country()) ?? "en";
}

/** The settings with the language of the visitor. content_language keeps the language of the website (manga chapters). */
export async function withVisitorLanguage(site: Site): Promise<Site> {
  const shown = { ...site, language: await visitorLanguage(site), content_language: site.language };
  const page = window as unknown as { __SITE__?: Site };
  if (page.__SITE__) page.__SITE__ = shown; // neverblock.tsx reads the settings here
  return shown;
}
