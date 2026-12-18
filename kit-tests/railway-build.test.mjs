// Railway (Railpack) reads next.config as text: the static export setting in it makes Railway serve out/, which a server
// build does not have ("/app/out": not found). Run in TEMPLATES: node --test kit-tests/*.test.mjs
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);

test("no template looks like a static export to Railway", () => {
  let checked = 0;
  for (const category of readdirSync(root, { withFileTypes: true })) {
    if (!category.isDirectory() || category.name.startsWith(".") || category.name === "VERSION") continue;
    for (const name of readdirSync(new URL(`${category.name}/`, root)).filter((n) => n.startsWith("TEMPLATE_"))) {
      for (const file of ["next.config.js", "next.config.mjs", "next.config.ts"]) {
        const path = new URL(`${category.name}/${name}/${file}`, root);
        if (!existsSync(path)) continue;
        checked++;
        assert.doesNotMatch(readFileSync(path, "utf8"), /output:\s*['"`]export['"`]/, `${category.name}/${name}/${file}`);
      }
    }
  }
  assert.ok(checked >= 5);
});
