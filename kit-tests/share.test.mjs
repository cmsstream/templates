// The share menu (kit/share.ts, kit/share-menu.tsx). Run in TEMPLATES: node --test kit-tests/*.test.mjs
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", new URL("..", import.meta.url)))("typescript"); // installed with the template
const folder = mkdtempSync(join(tmpdir(), "kit-"));
async function load(path) {
  const js = ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  const file = join(folder, path.replace(/\W+/g, "-") + ".mjs");
  writeFileSync(file, js.outputText.replace(/^import .*$/gm, "").replace(/^export const words\b.*$/m, "export { en, fr, ar };").replace(/^export const wordsFor.*$/m, ""));
  return import(pathToFileURL(file).href);
}
const { copyText, NETWORKS, shareAddress, shareWords } = await load("kit/share.ts");

const NAMES = ["TikTok", "Instagram", "YouTube", "Reddit", "Discord", "X", "Pinterest", "Facebook", "WhatsApp", "Telegram"];
const TITLE = "L'été & l'hiver: 50% #1 / ذئب?";
const ADDRESS = "https://zoro.example/anime/watch?anime=21&ep=3";

test("the ten networks, each with its icon and its color", () => {
  assert.deepEqual(NETWORKS.map((n) => n.name).sort(), [...NAMES].sort());
  const menu = read("kit/share-menu.tsx"), css = read("kit/theme.css");
  for (const { id } of NETWORKS) {
    assert.match(menu, new RegExp(`^  ${id}: [<(]`, "m"), `${id}: no icon`);
    assert.ok(css.includes(`[data-network="${id}"]`), `${id}: no color`);
  }
});

test("the web share links carry the complete address and the title", () => {
  const found = Object.fromEntries(NETWORKS.filter((n) => n.link).map((n) => [n.name, new URL(n.link(ADDRESS, TITLE))]));
  assert.deepEqual(Object.keys(found).sort(), ["Facebook", "Pinterest", "Reddit", "Telegram", "WhatsApp", "X"]);
  const values = (name) => Object.fromEntries(found[name].searchParams);
  assert.deepEqual(values("Reddit"), { url: ADDRESS, title: TITLE });
  assert.deepEqual(values("X"), { url: ADDRESS, text: TITLE });
  assert.deepEqual(values("Telegram"), { url: ADDRESS, text: TITLE });
  assert.deepEqual(values("Pinterest"), { url: ADDRESS, description: TITLE });
  assert.deepEqual(values("Facebook"), { u: ADDRESS });
  assert.deepEqual(values("WhatsApp"), { text: `${TITLE}\n${ADDRESS}` });
  for (const url of Object.values(found)) {
    assert.equal(url.protocol, "https:");
    assert.ok(!url.search.includes("+"), "a space is %20, never +");
  }
});

test("the networks without a web share link open their own page", () => {
  const homes = NETWORKS.filter((n) => !n.link);
  assert.deepEqual(homes.map((n) => n.name).sort(), ["Discord", "Instagram", "TikTok", "YouTube"]);
  for (const { home } of homes) assert.equal(new URL(home).protocol, "https:");
});

test("the address: the domain of the website, no tracking, no preview, no place on the page", () => {
  assert.equal(shareAddress("https://a.workers.dev/title/5/?utm_source=x&fbclid=1#episodes", "zoro.example"), "https://zoro.example/title/5");
  assert.equal(shareAddress("https://zoro.example/my-post?preview=secret"), "https://zoro.example/my-post");
  assert.equal(shareAddress("http://localhost:3000/"), "http://localhost:3000/");
  assert.equal(shareAddress("https://a.example/anime/watch?gclid=1&ep=3&anime=21", "zoro.example"), ADDRESS);
  assert.equal(shareAddress("https://zoro.example/anime/watch?anime=21&ep=3&episode=watch%2Fcms%2F21%2Fsub%2F3"), ADDRESS);
  assert.equal(shareAddress("https://zoro.example/title/tv-1/watch?s=2&e=4&utm_source=x"), "https://zoro.example/title/tv-1/watch?s=2&e=4");
  assert.equal(shareAddress("https://zoro.example/title/tv-1/watch?season=2&episode=4"), "https://zoro.example/title/tv-1/watch?season=2&episode=4");
  assert.equal(shareAddress("https://zoro.example/title/a/b?read=1"), "https://zoro.example/title/a/b?read=1");
  assert.equal(shareAddress("https://zoro.example/title/%D8%B0?ep=a%26b"), "https://zoro.example/title/%D8%B0?ep=a%26b");
});

test("copy: the clipboard, else the old way, else false", async () => {
  const set = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  let copied = "", field, focused = 0, old = () => { copied = field.value; return true; };
  const inside = { append: (element) => { field = element; } };
  set("document", {
    activeElement: { focus: () => { focused++; } }, execCommand: () => old(),
    createElement: () => ({ style: {}, select() {}, remove() { this.gone = true; } }),
  });
  set("navigator", { clipboard: { writeText: async (text) => { copied = text; } } });
  assert.equal(await copyText("one", inside), true);
  assert.equal(copied, "one");
  assert.equal(field, undefined);
  set("navigator", { clipboard: { writeText: async () => { throw new Error("NotAllowedError"); } } });
  assert.equal(await copyText("two", inside), true);
  assert.equal(copied, "two");
  set("navigator", {}); // http: no clipboard
  old = () => false;
  assert.equal(await copyText("three", inside), false);
  old = () => { throw new Error("refused"); };
  assert.equal(await copyText("four", inside), false);
  assert.ok(field.gone, "the field never stays in the page");
  assert.equal(focused, 3);
});

test("the words of the menu in the 15 languages", async () => {
  const words = { ...(await load("kit/text.ts")) };
  for (const file of readdirSync(join(root, "kit/i18n"))) Object.assign(words, await load(`kit/i18n/${file}`));
  assert.equal(Object.keys(words).length, 15);
  for (const [language, all] of Object.entries(words)) {
    const mine = shareWords(all);
    for (const [key, text] of Object.entries(mine)) {
      assert.ok(typeof text === "string" && text.trim(), `${language}.${key}`);
      assert.equal(text.includes("{network}"), key === "copiedFor" || key === "openNetwork", `${language}.${key}`);
      if (language !== "en") assert.notEqual(text, words.en[key], `${language}.${key} is English`);
    }
  }
});

test("each template has the share menu", () => {
  const uses = (dir) => readdirSync(dir, { withFileTypes: true }).some((entry) => {
    if (entry.isDirectory()) return entry.name !== "kit" && uses(join(dir, entry.name));
    return entry.name.endsWith(".tsx") && readFileSync(join(dir, entry.name), "utf8").includes("<ShareMenu ");
  });
  let count = 0;
  for (const category of readdirSync(root, { withFileTypes: true })) {
    if (!category.isDirectory() || category.name === "VERSION") continue;
    for (const template of readdirSync(join(root, category.name)).filter((name) => name.startsWith("TEMPLATE_"))) {
      const src = join(root, category.name, template, "src");
      if (!existsSync(src)) continue;
      assert.ok(uses(src), `${category.name}/${template}`);
      count++;
    }
  }
  assert.equal(count, 22);
});
