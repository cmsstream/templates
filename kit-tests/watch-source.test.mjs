// An embed that loads but has no video (kit/watch-source.ts). Run in TEMPLATES: node --test kit-tests/*.test.mjs
// The messages are the ones of AniSrc, recorded in the browser on 2026-12-23.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { beforeEach, mock, test } from "node:test";

const root = new URL("..", import.meta.url);
const require = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root)); // typescript and react of the template
const ts = require("typescript");
const js = ts.transpileModule(readFileSync(new URL("kit/watch-source.ts", root), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const kit = {};
new Function("exports", "require", js.outputText)(kit, require);
const { embedWatcher, EMBED_SILENT_MS, EMBED_MAX_STARTS } = kit;

let failed, busy, covered, watcher;
const send = (...types) => types.forEach((type) => watcher.message(typeof type === "string" ? { type } : type));
mock.timers.enable({ apis: ["setTimeout"] });
beforeEach(() => {
  failed = 0;
  covered = false;
  watcher = embedWatcher((value) => { failed++; busy = value; }, EMBED_SILENT_MS, (value) => { covered = value; });
});
const loaded = ["PLAYER_LOADER", "PLAYER_TITLE"]; // the embed shows its Play button
const pressed = ["PLAYER_UI", "PLAYER_LOADER", "PLAYER_TITLE"]; // the visitor pressed it

test("media not found: failed at once", () => {
  send("PLAYER_LOADER", "MEDIA_NOT_FOUND");
  assert.equal(failed, 1);
  assert.equal(busy, false);
});

test("no stream found (the player starts, then nothing): failed after the time", () => {
  send(...loaded, ...pressed);
  mock.timers.tick(EMBED_SILENT_MS - 1);
  assert.equal(failed, 0);
  mock.timers.tick(1);
  assert.equal(failed, 1);
});

test("a video that plays is never failed", () => {
  send(...loaded, ...pressed, "PLAYER_EVENT", { type: "PLAYER_UI", visible: false });
  mock.timers.tick(EMBED_SILENT_MS * 10);
  assert.equal(failed, 0);
});

test("a visitor who does not press Play: no timer", () => {
  send(...loaded);
  mock.timers.tick(EMBED_SILENT_MS * 10);
  assert.equal(failed, 0);
});

test("an expired embed loads again and waits for Play", () => {
  send(...loaded, ...pressed, "VS_EXPIRED", ...loaded);
  mock.timers.tick(EMBED_SILENT_MS * 10);
  assert.equal(failed, 0);
});

test("a captcha gives more time", () => {
  send(...loaded, ...pressed);
  mock.timers.tick(EMBED_SILENT_MS - 1);
  send({ type: "CST_KEYS", on: true });
  mock.timers.tick(EMBED_SILENT_MS - 1);
  assert.equal(failed, 0);
  mock.timers.tick(1);
  assert.equal(failed, 1);
});

const playing = (player_progress) => ({ type: "PLAYER_EVENT", data: { player_status: "playing", player_progress } });

test("a video that stops at the start and loads again without end: failed, busy", () => {
  send(...loaded);
  for (let start = 1; start < EMBED_MAX_STARTS; start++) {
    send(...pressed, playing(0), playing(0.1));
    mock.timers.tick(4000);
  }
  assert.equal(failed, 0);
  send(...pressed);
  assert.equal(failed, 1);
  assert.equal(busy, true);
  mock.timers.tick(EMBED_SILENT_MS * 10);
  assert.equal(failed, 1);
});

test("a video that really plays between two starts is never failed", () => {
  send(...loaded);
  for (let start = 0; start < EMBED_MAX_STARTS * 3; start++) send(...pressed, playing(0), playing(10.1));
  mock.timers.tick(EMBED_SILENT_MS * 10);
  assert.equal(failed, 0);
});

test("the loading logo covers a player that starts again, until it plays or a captcha needs the visitor", () => {
  send(...loaded, ...pressed, playing(0.1));
  assert.equal(covered, false);
  send(...pressed, playing(0.1));
  assert.equal(covered, true);
  send({ type: "CST_KEYS", on: true });
  assert.equal(covered, false);
  send(...pressed);
  assert.equal(covered, true);
  send(playing(5.1));
  assert.equal(covered, false);
});

test("another player, a stopped watcher: never failed", () => {
  for (const data of [null, "text", 5, { event: "ready" }]) watcher.message(data);
  send(...pressed);
  watcher.stop();
  mock.timers.tick(EMBED_SILENT_MS * 10);
  assert.equal(failed, 0);
});
