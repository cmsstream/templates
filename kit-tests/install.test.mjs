// "Install app" (kit/install.ts). Run in TEMPLATES: node --test kit-tests/*.test.mjs
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", new URL("..", import.meta.url)))("typescript");
const file = join(mkdtempSync(join(tmpdir(), "kit-")), "install.mjs");
writeFileSync(file, ts.transpileModule(readFileSync(join(root, "kit/install.ts"), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText);
const { installWay, INSTALL_SCRIPT } = await import(pathToFileURL(file).href);

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15";
const ANDROID = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
const way = (userAgent, { touch = 5, installed = false, offered = false } = {}) => installWay({ userAgent, maxTouchPoints: touch }, installed, offered);

test("the button: the dialog of the browser, the steps on the iPhone and the iPad, else nothing", () => {
  assert.equal(way(ANDROID, { offered: true }), "prompt");
  assert.equal(way(ANDROID), "android"); // the browser does not offer it yet: the steps
  assert.equal(way(IPHONE), "apple");
  assert.equal(way(MAC), "apple"); // an iPad
  assert.equal(way(MAC, { touch: 0 }), ""); // a Mac
  assert.equal(way(`${IPHONE} Instagram 390.0`), ""); // no home screen in there
  assert.equal(way(ANDROID.replace("; K)", "; Pixel 8; wv)")), "");
});

test("never in the installed app", () => {
  for (const agent of [ANDROID, IPHONE]) assert.equal(way(agent, { installed: true, offered: true }), "");
});

test("the script in <head> keeps the offer of the browser for the button", () => {
  const page = new EventTarget();
  new Function("addEventListener", "dispatchEvent", "window", INSTALL_SCRIPT)(page.addEventListener.bind(page), page.dispatchEvent.bind(page), page);
  let told = 0;
  page.addEventListener("kit-install", () => told++);
  const offer = new Event("beforeinstallprompt", { cancelable: true });
  page.dispatchEvent(offer);
  assert.ok(page.__INSTALL__ === offer && offer.defaultPrevented && told === 1);
});

test("a template with a manifest has the script, the button and the icons", () => {
  let found = 0;
  for (const category of readdirSync(root)) for (const n of [1, 2, 3, 4, 5]) {
    const folder = join(root, category, `TEMPLATE_${n}`), layout = join(folder, "src/app/layout.static.tsx");
    if (!existsSync(layout) || !readFileSync(layout, "utf8").includes('rel="manifest"')) continue;
    found++;
    assert.match(readFileSync(layout, "utf8"), /INSTALL_SCRIPT \}\}/);
    assert.match(readFileSync(join(folder, "src/components/navbar.tsx"), "utf8"), /<InstallButton /);
    assert.match(readFileSync(join(folder, "src/components/site-shell.tsx"), "utf8"), /<InstallNotice /);
    const icons = readdirSync(join(folder, "public/app-icons"));
    const logos = icons.filter((f) => /-\d\d-192\.png$/.test(f)).map((f) => f.replace("-192.png", ""));
    assert.ok(logos.length >= 10);
    for (const logo of logos) for (const kind of ["512", "full-512", "full-180"]) assert.ok(icons.includes(`${logo}-${kind}.png`), `${logo}-${kind}`);
  }
  assert.ok(found >= 1);
});
