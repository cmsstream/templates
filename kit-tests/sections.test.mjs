// Tests of kit/sections.tsx and sections.css: each layout of styles.json has its home sections. Run in TEMPLATES: node --test kit-tests/
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("..", import.meta.url);
const styles = JSON.parse(readFileSync(new URL("kit/styles.json", root), "utf8"));
const tsx = readFileSync(new URL("kit/sections.tsx", root), "utf8");
const css = readFileSync(new URL("kit/sections.css", root), "utf8");
const kitLayouts = [...tsx.match(/KIT_LAYOUTS: Layout\[\] = \[([^\]]+)\]/)[1].matchAll(/"([a-z-]+)"/g)].map((m) => m[1]);

test("each layout of the styles is the template's own (standard) or a kit layout", () => {
  for (const [key, style] of Object.entries(styles.styles ?? styles)) {
    assert.ok(style.layout === "standard" || kitLayouts.includes(style.layout), `${key}: no home sections for ${style.layout}`);
  }
});

test("each kit layout has its rules in sections.css", () => {
  for (const layout of kitLayouts) {
    assert.ok(css.includes(`[data-layout="${layout}"]`), `sections.css has no rule for ${layout}`);
  }
});

test("the sections do not use .kit-card, which theme.css styles as a boxed surface", () => {
  assert.ok(!/kit-card/.test(tsx + css));
});
