// Tests of kit/styles.ts: the 20 styles of ADR-002 are readable with any brand color. Run in TEMPLATES: node --test kit-tests/
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";

const root = new URL("..", import.meta.url);
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root))("typescript");
const json = readFileSync(new URL("kit/styles.json", root), "utf8");
const source = readFileSync(new URL("kit/styles.ts", root), "utf8").replace('import STYLE_FILE from "./styles.json";', `const STYLE_FILE = ${json};`);
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const file = join(mkdtempSync(join(tmpdir(), "kit-")), "styles.mjs");
writeFileSync(file, js.outputText);
const { STYLE_IDS, DEFAULT_STYLE, palette, styleVariables, contrast, inkOn } = await import(pathToFileURL(file).href);

const ADR = ["cinematic", "minimalist", "editorial", "compact", "bento-grid", "magazine", "gallery", "masonry", "dashboard",
  "fullscreen", "glassmorphism", "flat-design", "neo-brutalism", "floating-ui", "japanese-minimalism", "cyberpunk",
  "futuristic", "dark-luxury", "anime-showcase", "streaming-platform"];
const BRANDS = ["#e9376b", "#2563eb", "#facc15", "#16a34a", "#000000", "#ffffff", "#7c3aed", "#f97316", "#06b6d4", "#808080"];

test("the 20 styles of ADR-002, each with a known layout", () => {
  assert.deepEqual([...STYLE_IDS].sort(), [...ADR].sort());
  const layouts = new Set(["standard", "bento", "magazine", "gallery", "masonry", "dashboard", "fullscreen", "compact", "editorial", "showcase", "streaming"]);
  for (const id of STYLE_IDS) assert.ok(layouts.has(styleVariables(id, "#e9376b").style.layout), id);
});

test("text is readable with each style and each brand color, in both modes", () => {
  const bad = [];
  for (const id of STYLE_IDS) {
    for (const brand of BRANDS) {
      const p = palette(id, brand);
      const checks = {
        "text/bg": [contrast(p.text, p.bg), 7], "text/surface": [contrast(p.text, p.surface), 4.5],
        "other text/bg": [contrast(p.other.text, p.other.bg), 7], "other text/surface": [contrast(p.other.text, p.other.surface), 4.5],
        "brand ink": [contrast(p.brandInk, p.brand), 4.5],
      };
      for (const [name, [value, min]] of Object.entries(checks)) if (value < min) bad.push(`${id} ${brand} ${name} ${value.toFixed(2)}`);
    }
  }
  assert.deepEqual(bad, []);
});

test("all the CSS variables of theme.css; unknown style and bad color fall back", () => {
  const { id, vars, attributes } = styleVariables("nope", "red");
  assert.equal(id, DEFAULT_STYLE);
  assert.equal(vars["--brand"], "#e9376b");
  for (const name of ["--main-bg", "--main-surface", "--main-text", "--other-bg", "--other-surface", "--other-text", "--kit-radius",
    "--kit-border-width", "--kit-shadow", "--kit-blur", "--font-heading", "--font-body", "--heading-weight", "--spacing", "--kit-motion"]) {
    assert.ok(vars[name], name);
  }
  assert.deepEqual(Object.keys(attributes), ["data-style", "data-layout", "data-tone"]);
  assert.equal(styleVariables("glassmorphism", "#2563eb").vars["--main-surface"].startsWith("rgb("), true); // see-through
  assert.equal(inkOn("#ffffff"), "#000000");
});
