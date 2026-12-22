// The language of the visitor (kit/language.ts). Run in TEMPLATES: node --test kit-tests/*.test.mjs
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { beforeEach, test } from "node:test";

const root = new URL("..", import.meta.url);
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root))("typescript"); // installed with the template
const js = ts.transpileModule(readFileSync(new URL("kit/language.ts", root), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const file = join(mkdtempSync(join(tmpdir(), "kit-")), "language.mjs");
writeFileSync(file, js.outputText);
const { fromBrowser, fromCountry, isBot, LANGUAGES, withVisitorLanguage } = await import(pathToFileURL(file).href);

const site = { name: "Zoro", language: "ar" };
let store, asked;
function visitor({ languages = [], agent = "Mozilla/5.0 Chrome/130", country = "", saved } = {}) {
  store = new Map(saved ? [["lang", saved]] : []);
  asked = 0;
  const set = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  set("window", {});
  set("localStorage", { getItem: (key) => store.get(key) ?? null });
  set("navigator", { languages, language: languages[0] ?? "", userAgent: agent });
  set("fetch", async () => { asked++; return Response.json({ country }); });
}
beforeEach(() => visitor());

test("the menu has exactly the languages of text.ts", () => {
  const found = /export const words[^{]*\{([^}]*)\}/.exec(readFileSync(new URL("../kit/text.ts", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(LANGUAGES).sort(), found[1].split(",").map((s) => s.trim()).filter(Boolean).sort());
});

test("browser languages: the first one that we have, without the region", () => {
  assert.equal(fromBrowser(["pt-BR", "en"]), "pt");
  assert.equal(fromBrowser(["ja-JP", "fr-CA"]), "fr");
  assert.equal(fromBrowser(["nn-NO"]), "nb");
  assert.equal(fromBrowser(["ja", "constructor"]), undefined);
});

test("country", () => {
  assert.equal(fromCountry("tn"), "ar");
  assert.equal(fromCountry("BR"), "pt");
  assert.equal(fromCountry("JP"), undefined);
  assert.equal(fromCountry(""), undefined);
});

test("order: choice, browser, country, English", async () => {
  visitor({ saved: "de", languages: ["fr"], country: "IT" });
  assert.equal((await withVisitorLanguage(site)).language, "de");
  visitor({ languages: ["fr-FR"], country: "IT" });
  assert.equal((await withVisitorLanguage(site)).language, "fr");
  assert.equal(asked, 0, "no question for the country when the browser is enough");
  visitor({ languages: ["ja"], country: "IT" });
  assert.equal((await withVisitorLanguage(site)).language, "it");
  visitor({ languages: ["ja"], country: "JP" });
  assert.equal((await withVisitorLanguage(site)).language, "en");
  visitor({ saved: "xx", languages: ["es"] });
  assert.equal((await withVisitorLanguage(site)).language, "es", "a bad saved value is ignored");
});

test("search engines keep the language of the website, and the choice is never saved automatically", async () => {
  const agent = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
  assert.ok(isBot(agent));
  visitor({ agent, languages: ["en-US"] });
  assert.equal((await withVisitorLanguage(site)).language, "ar");
  visitor({ languages: ["fr"] });
  const shown = await withVisitorLanguage(site);
  assert.equal(shown.content_language, "ar");
  assert.equal(site.language, "ar", "the settings themselves do not change");
  assert.equal(store.size, 0);
});
