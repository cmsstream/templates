import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(new URL("../ANIME/TEMPLATE_1/package.json", import.meta.url)); // typescript of the template
const ts = require("typescript");

const file = (n) => readFileSync(new URL(`../ANIME/TEMPLATE_${n}/src/lib/normal-titles.ts`, import.meta.url), "utf8");
const js = ts.transpileModule(file(3), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { NORMAL_TITLES, withNormalTitles } = await import(`data:text/javascript,${encodeURIComponent(js)}`);
const ids = (...list) => list.map((id) => ({ id }));

test("the same two titles in the five anime templates and in the Worker", () => {
  for (const n of [1, 2, 4, 5]) assert.equal(file(n), file(3));
  const worker = readFileSync(new URL("../worker/src/catalog.ts", import.meta.url), "utf8");
  assert.ok(worker.includes(`NORMAL_TITLES = [${NORMAL_TITLES.join(", ")}]`));
  assert.equal(NORMAL_TITLES.length, 2);
});

test("a normal title goes to its place in the order of AniList; other 18+ titles stay out", () => {
  const [a, b] = NORMAL_TITLES;
  const place = (list, order) => withNormalTitles(ids(...list), ids(a, b), order).map((m) => m.id);
  assert.deepEqual(place([1, 2, 3], [1, a, 777, 2, 3]), [1, a, 2, 3]);
  assert.deepEqual(place([1, 2], [1, 2, b]), [1, 2, b]);
  assert.deepEqual(place([], [a]), [a]);
  assert.deepEqual(place([1, 2], [1, 2]), [1, 2]); // not on this page
});
