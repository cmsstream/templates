// Tests of the manga finder module through the provider server: key, paths, disk cache, clearance harvest and
// retries, harvest/status routes. No browser and no network: fetchPicture and harvest are fakes.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { DiskCache } from "../manga_finder/cache.mjs";
import { createProvider } from "../server.mjs";

const KEY = "media-key";
const PROVIDER_KEY = "provider-key";
let dir, server, base;
const now = () => Date.now() / 1000;

async function start(manga = {}) {
  const handler = createProvider({
    find: async () => ({ streams: [], trace: [] }), key: PROVIDER_KEY, mangaKey: KEY, log: () => {},
    manga: { apiBase: "https://api.test", cacheDir: dir, cooldown: 0, cookieMaxAge: 60, ...manga },
  });
  server = createServer((request, response) => { handler(request, response); });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
}

beforeEach(() => { dir = mkdtempSync(join(tmpdir(), "manga-test-")); });
afterEach(async () => {
  if (server) await new Promise((resolve) => { server.closeAllConnections?.(); server.close(resolve); });
  server = null;
});

const get = (path, key = KEY) => fetch(base + path, { headers: key ? { "X-Media-Key": key } : {} });
const post = (path, key = KEY) => fetch(base + path, { method: "POST", headers: key ? { "X-Media-Key": key } : {} });

test("health is public; the manga routes need X-Media-Key", async () => {
  await start();
  const health = await fetch(`${base}/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).modules.manga_finder, "ok");
  assert.equal((await get("/manga/image?path=/chapters/a/001.webp", null)).status, 403);
  assert.equal((await get("/manga/image?path=/chapters/a/001.webp", "bad")).status, 403);
  assert.equal((await get("/manga/image?path=/chapters/a/001.webp", PROVIDER_KEY)).status, 403);
  assert.equal((await get("/manga/status", null)).status, 403);
  assert.equal((await post("/manga/harvest", null)).status, 403);
  // the provider key does not open the manga routes and the media key does not open the video routes
  const video = await fetch(`${base}/movie/550`, { headers: { Authorization: `Bearer ${KEY}` } });
  assert.equal(video.status, 403);
});

test("only the pictures of the API are accepted", async () => {
  await start({ fetchPicture: async () => ({ status: 200, kind: "image/webp", body: Buffer.from("X") }) });
  for (const path of [
    "/api/manga/section", "/uploads/x.svg", "/chapters/../a.webp", "/chapters/a/b.txt",
    "/chapters/a/", "/other/001.webp",
  ]) {
    assert.equal((await get(`/manga/image?path=${encodeURIComponent(path)}`)).status, 403, path);
  }
  assert.equal((await get("/manga/image")).status, 422);
});

test("a picture is fetched once, then served from the disk", async () => {
  const calls = [];
  await start({
    fetchPicture: async (path, state) => {
      calls.push({ path, state });
      return { status: 200, kind: "image/webp", body: Buffer.from("WEBP-DATA") };
    },
  });
  const first = await get("/manga/image?path=/chapters/a/001.webp");
  assert.equal(first.status, 200);
  assert.equal(await first.text(), "WEBP-DATA");
  assert.equal(first.headers.get("content-type"), "image/webp");
  assert.equal(first.headers.get("x-media-cache"), "MISS");
  const second = await get("/manga/image?path=/chapters/a/001.webp");
  assert.equal(second.status, 200);
  assert.equal(second.headers.get("x-media-cache"), "HIT");
  assert.equal(await second.text(), "WEBP-DATA");
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0], { path: "/chapters/a/001.webp", state: {} });
});

test("a challenge triggers one harvest (headless Chromium), then the picture", async () => {
  const seen = [];
  let harvested = 0;
  await start({
    fetchPicture: async (path, state) => {
      seen.push({ ...(state.cookies || {}) });
      if (!state.cookies) return { status: 403, kind: "text/html; charset=UTF-8", body: Buffer.from("<title>Just a moment...</title>") };
      return { status: 200, kind: "image/webp", body: Buffer.from("OK") };
    },
    harvest: async (apiBase) => {
      harvested++;
      return { cookies: { cf_clearance: "clear" }, user_agent: "UA", obtained_at: now(), address: apiBase };
    },
  });
  const answer = await get("/manga/image?path=/chapters/a/002.webp");
  assert.equal(answer.status, 200);
  assert.equal(await answer.text(), "OK");
  assert.equal(answer.headers.get("x-media-cache"), "MISS");
  assert.deepEqual(seen, [{}, { cf_clearance: "clear" }]);
  assert.equal(harvested, 1);
  const status = await (await get("/manga/status")).json();
  assert.equal(status.ok, true);
  assert.equal(status.api, "https://api.test");
  assert.equal(status.cookie.present, true);
  assert.deepEqual(status.cookie.names, ["cf_clearance"]);
  assert.equal(status.cookie.user_agent, "UA");
  assert.equal(status.cache.bytes, 2);
});

test("a cover is fetched without a harvest when no challenge comes", async () => {
  let harvested = 0;
  await start({
    fetchPicture: async (path, state) => {
      assert.deepEqual(state, {});
      return { status: 200, kind: "image/jpeg", body: Buffer.from("JPG") };
    },
    harvest: async () => { harvested++; return { cookies: { cf_clearance: "x" }, obtained_at: now() }; },
  });
  const answer = await get("/manga/image?path=/uploads/covers/one.jpg");
  assert.equal(answer.status, 200);
  assert.equal(answer.headers.get("content-type"), "image/jpeg");
  assert.equal(await answer.text(), "JPG");
  assert.equal(harvested, 0);
});

test("a failed harvest answers 502 and the cooldown stops a second browser", async () => {
  let harvested = 0;
  await start({
    cooldown: 60,
    fetchPicture: async () => ({ status: 403, kind: "text/html", body: Buffer.from("challenge") }),
    harvest: async () => { harvested++; throw new Error("the challenge did not clear in time"); },
  });
  const first = await get("/manga/image?path=/chapters/a/003.webp");
  assert.equal(first.status, 502);
  assert.equal((await first.json()).detail, "harvest failed: the challenge did not clear in time");
  const second = await get("/manga/image?path=/chapters/a/003.webp");
  assert.equal(second.status, 502);
  assert.equal((await second.json()).detail, "harvest failed recently; try again in a few seconds");
  assert.equal(harvested, 1);
});

test("a non-image answer without a challenge is a 502 of the API, not a harvest", async () => {
  let harvested = 0;
  await start({
    fetchPicture: async () => ({ status: 404, kind: "image/png", body: Buffer.from("") }),
    harvest: async () => { harvested++; return { cookies: { cf_clearance: "x" }, obtained_at: now() }; },
  });
  const answer = await get("/manga/image?path=/chapters/a/004.webp");
  assert.equal(answer.status, 502);
  assert.equal((await answer.json()).detail, "the API returned 404 (image/png)");
  assert.equal(harvested, 0);
});

test("POST /manga/harvest makes a new cookie at once; other methods and routes are refused", async () => {
  let harvested = 0;
  await start({
    harvest: async (apiBase) => {
      harvested++;
      return { cookies: { cf_clearance: "clear", __cf_bm: "bm" }, user_agent: "UA", obtained_at: 1234.5, address: apiBase };
    },
  });
  const answer = await post("/manga/harvest");
  assert.equal(answer.status, 200);
  assert.deepEqual(await answer.json(), {
    ok: true, obtained_at: 1234.5, cookies: ["__cf_bm", "cf_clearance"], user_agent: "UA",
  });
  assert.equal(harvested, 1);
  assert.equal((await get("/manga/harvest")).status, 405);
  assert.equal((await post("/manga/harvest", PROVIDER_KEY)).status, 403);
  assert.equal((await get("/manga/other")).status, 404);
  assert.equal((await get("/manga")).status, 404);
});

test("the disk cache keeps the limit: the least recently used pictures go first, other files stay", async () => {
  const cache = new DiskCache(dir, 0.001); // ~1048 bytes
  writeFileSync(join(dir, "state.json"), "{}");
  cache.put("/chapters/a/old.webp", Buffer.alloc(600, 1));
  await new Promise((resolve) => setTimeout(resolve, 25));
  cache.put("/chapters/a/new.webp", Buffer.alloc(600, 2));
  assert.equal(cache.get("/chapters/a/old.webp"), null);
  assert.equal(cache.get("/chapters/a/new.webp")?.length, 600);
  assert.ok(cache.size <= cache.maxBytes);
  assert.equal(new DiskCache(dir, 0.001).get("/chapters/a/new.webp")?.length, 600); // the size of a filled folder at start
});
