// The social profiles in the footer: the icon row of the kit, and its place in each template.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const read = (...path) => readFileSync(join(root, ...path), "utf8");
const files = (folder) => readdirSync(folder).flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? (name === "kit" ? [] : files(path)) : path.endsWith(".tsx") ? [path] : [];
});
const templates = readdirSync(root).filter((name) => /^[A-Z-]+$/.test(name) && statSync(join(root, name)).isDirectory())
  .flatMap((category) => readdirSync(join(root, category)).filter((name) => /^TEMPLATE_\d+$/.test(name)).map((name) => `${category}/${name}`));

test("each template shows the social profiles one time, in its footer", () => {
  assert.ok(templates.length >= 22, `${templates.length} templates`);
  for (const template of templates) {
    const pages = files(join(root, template, "src")).map((path) => readFileSync(path, "utf8"));
    const places = pages.flatMap((code) => code.match(/<SocialLinks /g) ?? []);
    assert.equal(places.length, 1, template);
    const code = pages.find((page) => page.includes("<SocialLinks "));
    assert.match(code, /<footer[\s\S]*<SocialLinks site=\{site\}[\s\S]*<\/footer>/, template);
  }
});

test("each network of the CMS has a name and an icon", () => {
  const order = read("kit/social-links.tsx").match(/const ORDER = \[(.*?)\]/)[1].match(/\w+/g);
  assert.deepEqual([...order].sort(), ["discord", "facebook", "instagram", "tiktok", "x", "youtube"]);
  for (const id of order) {
    assert.match(read("kit/share.ts"), new RegExp(`id: "${id}", name: "`), id);
    assert.match(read("kit/share-menu.tsx"), new RegExp(`\\n  ${id}: <`), id);
  }
});
