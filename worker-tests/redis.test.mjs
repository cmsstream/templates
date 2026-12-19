// The shared cache of all the websites in Redis (worker/src/redis.ts). Run in TEMPLATES: node --test worker-tests/
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { after, beforeEach, test } from "node:test";

// --- Load worker/src and kit/ (TypeScript), the same way as worker.test.mjs -------------------------------------------
const root = new URL("..", import.meta.url);
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root))("typescript");
const out = mkdtempSync(join(tmpdir(), "worker-movies-"));
const files = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
const base = new URL(".", root).pathname.replace(/^\/([A-Za-z]:)/, "$1");
for (const file of [...files(join(base, "worker/src")), ...files(join(base, "kit"))].filter((f) => /\.ts$/.test(f))) {
  const target = join(out, relative(base, file)).replace(/\.ts$/, ".mjs");
  mkdirSync(dirname(target), { recursive: true });
  const source = readFileSync(file, "utf8").replace(/import (\w+) from "\.\/(\w+)\.json";/, (_, name, json) =>
    `const ${name} = ${readFileSync(join(dirname(file), `${json}.json`), "utf8")};`);
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  writeFileSync(target, js.replace(/from "(\.{1,2}\/[^"]+?)"/g, (_, p) => `from "${p}.mjs"`));
}
const worker = await import(pathToFileURL(join(out, "worker/src/index.mjs")).href);

// --- Fakes: one Redis, and each "location" of Cloudflare has its own cache ---------------------------------------------
const SHELL = `<!DOCTYPE html><html><head><title> </title></head><body><div id="kit-seo" class="min-h-screen"></div></body></html>`;
const ASSETS = { fetch: async () => new Response(SHELL) };
const SITE = {
  host: "movies.example", name: "Lumen", category: "movies", age_group: "all", language: "fr", description: "Films.", logo_url: "", icon_url: "",
  color: "#e50914", dark: true, contact: "a@b.co", legal: "", shows_ads: false, style: null, ads: [], verify: [], search: null, hidden: [], analytics: null,
};
const TOKEN = "tmdb-secret", REDIS_KEY = "redis-secret", HOUR = 3600_000;
const CATALOGS = JSON.stringify([{ format: "tmdb", url: "https://api.themoviedb.org/3", key: TOKEN }]);
let calls, redis, commands, up, now, work, number = 0, env;
const realNow = Date.now;
const location = () => {
  const store = new Map();
  return {
    async match(k) { const e = store.get(k); return e && e.until > Date.now() ? new Response(e.body, { headers: e.headers }) : undefined; },
    async put(k, v) {
      const seconds = Number(/max-age=(\d+)/.exec(v.headers.get("Cache-Control"))?.[1] ?? 0);
      store.set(k, { body: await v.arrayBuffer(), headers: [...v.headers], until: Date.now() + seconds * 1000 });
    },
  };
};
beforeEach(() => {
  calls = []; commands = []; redis = new Map(); up = { cms: true, tmdb: true, anilist: true, redis: true }; now = realNow(); work = [];
  Date.now = () => now;
  const host = `redis-${number += 1}.example`; // a Redis that failed is not asked for 30 seconds: each test has its own
  env = { ASSETS, CMS_URL: "https://cms.example", CATALOGS, REDIS: JSON.stringify({ url: `https://${host}`, key: REDIS_KEY }) };
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    calls.push(url.host);
    if (url.host === host) {
      if (!up.redis) throw new TypeError("no network");
      assert.equal(init.headers.Authorization, `Bearer ${REDIS_KEY}`);
      const [name, key, value, ex, seconds] = JSON.parse(init.body);
      commands.push({ name, key, value, seconds });
      if (name === "GET") return Response.json({ result: redis.get(key) ?? null });
      assert.equal(ex, "EX"); // each entry has an end: a cache, not a database
      redis.set(key, value);
      return Response.json({ result: "OK" });
    }
    if (url.host === "cms.example") return up.cms ? Response.json(SITE) : new Response("x", { status: 502 });
    if (url.host === "graphql.anilist.co") {
      return up.anilist ? Response.json({ data: { Media: { id: 21 } } }) : Response.json({ errors: [{ message: "Too Many Requests." }] }, { status: 429 });
    }
    return up.tmdb ? Response.json({ results: [], page: 1 }) : new Response("x", { status: 500 });
  };
});
after(() => { Date.now = realNow; });
const ctx = { waitUntil: (p) => { work.push(p); } };
const ask = async (cache, path = "/_catalog/tmdb/trending/movie/week?language=fr", more = env, init = {}) => {
  const answer = await worker.handle(new Request(`https://movies.example${path}`, { headers: { "Sec-Fetch-Site": "same-origin" }, ...init }), more, ctx, cache);
  await Promise.all(work.splice(0));
  return answer;
};
const count = (host) => calls.filter((c) => c === host).length;
const TMDB = "api.themoviedb.org";

test("an answer of one location serves all the locations, and Redis deletes it after 3 days", async () => {
  const one = location();
  assert.equal((await ask(one)).status, 200);
  assert.deepEqual(commands.map((c) => c.name), ["GET", "SET"]);
  assert.equal(commands[1].seconds, 3 * 24 * 3600);
  await ask(one);
  assert.equal(commands.length, 2); // the cache of Cloudflare: Redis is not asked
  const other = await ask(location());
  assert.deepEqual(await other.json(), { results: [], page: 1 });
  assert.equal(count(TMDB), 1);
});

test("an answer of Redis does not live longer than the answer of the catalog", async () => {
  const first = await ask(location());
  const seconds = Number(/max-age=(\d+)/.exec(first.headers.get("Cache-Control"))[1]);
  now += 600_000;
  const second = await ask(location());
  assert.equal(second.headers.get("Cache-Control"), `public, max-age=${seconds - 600}`);
  now += seconds * 1000;
  await ask(location());
  assert.equal(count(TMDB), 2); // too old: the catalog again
});

test("the catalog does not answer: the last answer of Redis", async () => {
  await ask(location());
  now += 30 * HOUR;
  up.tmdb = false;
  const answer = await ask(location());
  assert.equal(answer.status, 200);
  assert.equal(answer.headers.get("Cache-Control"), "public, max-age=60"); // the next minute asks the catalog again
  assert.equal((await ask(location(), "/_catalog/tmdb/trending/tv/week")).status, 502); // never saved: the error, as before
});

test("AniList: shared, and the last answer when it refuses", async () => {
  const post = { method: "POST", body: '{"query":"{ Media(id: 21) { id } }"}', headers: { Origin: "https://movies.example" } };
  await ask(location(), "/_anilist", env, post);
  await ask(location(), "/_anilist", env, post);
  assert.equal(count("graphql.anilist.co"), 1);
  now += 12 * HOUR;
  up.anilist = false;
  const answer = await ask(location(), "/_anilist", env, post);
  assert.equal(answer.status, 200);
  assert.deepEqual(await answer.json(), { data: { Media: { id: 21 } } });
});

test("the CMS does not answer: the website stays open with its last settings", async () => {
  const one = location();
  assert.equal((await ask(one, "/robots.txt")).status, 200);
  now += 10 * 60_000;
  await ask(one, "/robots.txt");
  assert.deepEqual(commands.map((c) => c.name), ["SET"]); // one copy each 6 hours, no reading while the CMS answers
  now += HOUR;
  up.cms = false;
  assert.equal((await ask(location(), "/robots.txt")).status, 200);
  assert.equal((await ask(location(), "/robots.txt", { ...env, REDIS: undefined })).status, 503); // without Redis, as before
});

test("Redis fails, or is not in the CMS: the website works as before", async () => {
  up.redis = false;
  assert.equal((await ask(location())).status, 200);
  const asked = calls.filter((c) => c.startsWith("redis-")).length;
  assert.equal((await ask(location())).status, 200);
  assert.equal(calls.filter((c) => c.startsWith("redis-")).length, asked); // not asked again for 30 seconds
  for (const REDIS of [undefined, "", "{bad", '{"url":""}']) assert.equal((await ask(location(), undefined, { ...env, REDIS })).status, 200);
});

test("the keys are never in Redis or in an answer, and the pages are not in Redis", async () => {
  const answer = await ask(location());
  await ask(location(), "/");
  const all = JSON.stringify([...redis]) + await answer.text();
  assert.ok(!all.includes(TOKEN) && !all.includes(REDIS_KEY));
  assert.ok([...redis.keys()].every((k) => !k.includes("pages.cache")));
});
