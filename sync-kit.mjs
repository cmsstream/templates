// Copies kit/ into src/kit/ of each template. Run: node sync-kit.mjs
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const kit = join(root, "kit");
let count = 0;
for (const category of readdirSync(root, { withFileTypes: true })) {
  if (!category.isDirectory() || ["kit", "VERSION"].includes(category.name) || category.name.startsWith(".")) continue;
  for (const template of readdirSync(join(root, category.name), { withFileTypes: true })) {
    const src = join(root, category.name, template.name, "src");
    if (!template.isDirectory() || !existsSync(src)) continue;
    rmSync(join(src, "kit"), { recursive: true, force: true });
    cpSync(kit, join(src, "kit"), { recursive: true });
    console.log(`kit -> ${category.name}/${template.name}`);
    count++;
  }
}
console.log(`${count} template(s)`);
