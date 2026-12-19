// Tests of the Worker for the Manga, Comics, Adult and Anime Adult templates: the keys of each catalog, the safety rule, the SEO
// pages (titles.ts). Run in TEMPLATES: node --test worker-tests/*.test.mjs   No network, no build.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { beforeEach, test } from "node:test";

// --- Load worker/src and kit/ (TypeScript), the same way as worker.test.mjs -------------------------------------------
const root = new URL("..", import.meta.url);
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root))("typescript");
const out = mkdtempSync(join(tmpdir(), "worker-titles-"));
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
const safety = await import(pathToFileURL(join(out, "worker/src/safety.mjs")).href);

// --- Fakes ------------------------------------------------------------------------------------------------------------
const SHELL = `<!DOCTYPE html><html><head><title> </title></head><body><div id="kit-seo"></div></body></html>`;
const ASSETS = { async fetch(request) {
  const path = new URL(typeof request === "string" ? request : request.url).pathname;
  return new Response(SHELL, { status: ["/", "/title/_", "/title/_/_", "/search"].includes(path) ? 200 : 404 });
} };
const site = (category, more = {}) => ({
  host: "x.example", name: "Site", category, age_group: category.includes("adult") ? "18" : "all", language: "en", description: "Text.", logo_url: "",
  icon_url: "", color: "#e50914", dark: true, contact: "a@b.co", legal: "", shows_ads: false, style: null, ads: [], verify: [], hidden: [], analytics: null,
  search: /manga|anime/.test(category) ? { api: "anilist", adult: category.includes("adult"), hidden: [] } : null, ...more,
});
const KEYS = { mal: "mal-secret", mangadex: "", comicvine: "cv-secret", metron: "user:pass-secret" };
const HOSTS = { mal: "api.myanimelist.net/v2", mangadex: "api.mangadex.org", comicvine: "comicvine.gamespot.com/api", metron: "metron.cloud/api" };
/** The porn_worker of the account, with answers that did not pass any rule. */
const PORN_API = { async fetch(request) {
  assert.equal(request.headers.get("X-Porn-Key"), "porn-secret");
  const url = new URL(request.url);
  asked.push(url);
  const list = { items: [CLEAN, BLOCKED, NAMED], page: 1, hasNext: false, total: null };
  if (url.pathname === "/videos") return Response.json(list);
  if (url.pathname === "/channels/studio") return Response.json({ id: "studio", name: "Studio", videos: list });
  const found = list.items.find((v) => url.pathname === `/videos/${v.id}`);
  return found ? Response.json({ ...found, related: list.items }) : new Response("{}", { status: 404 });
} };
const env = { ASSETS, CMS_URL: "https://cms.example", CMS_WORKER_KEY: "wk", PORN_API, PORN_API_KEY: "porn-secret",
  CATALOGS: JSON.stringify(Object.entries(KEYS).map(([format, key]) => ({ format, url: `https://${HOSTS[format]}`, ...(key ? { key } : {}) }))) };
const media = (id, more = {}) => ({
  id, type: "MANGA", isAdult: false, title: { english: `Title ${id}` }, synonyms: [], description: "Plain <i>text</i>.", genres: ["Drama"], tags: [],
  coverImage: { extraLarge: "https://img/c.jpg" }, startDate: { year: 2020 }, ...more });
const volume = (id, publisher, more = {}) => ({ id, name: `Series ${id}`, image: { medium_url: "https://img/v.jpg" }, deck: "Deck.", start_year: "1999", publisher: { id: 1, name: publisher }, ...more });
const video = (id, more = {}) => ({ id, title: `Video ${id}`, text: "Neutral.", date: "2024-05-01", tags: ["Couple"], streams: [], ...more });
const CLEAN = video("xh-xhAAAA1"), BLOCKED = video("xh-xhBBBB2", { tags: ["Teen"] }), NAMED = video("xh-3", { original: "A schoolgirl story" });

let asked, calls, cache, store, current, anilist, comicStatus;
beforeEach(() => {
  asked = []; calls = []; store = new Map(); comicStatus = 1; anilist = [media(1)];
  cache = {
    async match(k) { const e = store.get(k); return e && new Response(e.body, { status: e.status, headers: e.headers }); },
    async put(k, v) { store.set(k, { body: await v.arrayBuffer(), status: v.status, headers: [...v.headers] }); },
  };
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    calls.push({ url, headers: init?.headers ?? {} });
    if (url.pathname === "/api/catalog/public/site") return Response.json(current);
    if (url.pathname === "/api/catalog/public/anilist") {
      const { variables: v } = JSON.parse(init.body);
      if (!v.id) return Response.json({ data: { Page: { media: anilist } } });
      const found = anilist.find((m) => m.id === v.id);
      return Response.json({ data: { Media: found ? { ...found, recommendations: { nodes: anilist.map((m) => ({ mediaRecommendation: m })) } } : null } });
    }
    const path = url.pathname;
    if (url.host === "comicvine.gamespot.com") {
      const ok = (results) => Response.json({ status_code: comicStatus, results });
      if (path === "/api/publishers/") return ok(url.searchParams.get("filter") === "name:Last Gasp" ? [{ id: 7, name: "Last Gasp" }] : []);
      if (path === "/api/publisher/4010-7/") return ok({ volumes: [{ id: 30 }, { id: 31 }] });
      if (path === "/api/volumes/") return ok([volume(30, "Last Gasp"), volume(31, "Last Gasp", { deck: "A high school story." }), volume(32, "Harbor"), volume(33, "Eros Comix")]);
      const id = Number(path.match(/4050-(\d+)/)?.[1]);
      if (id === 404) return Response.json({ status_code: 101, results: [] });
      return ok(volume(id, { 30: "Last Gasp", 33: "Eros Comix" }[id] ?? "Harbor"));
    }
    return Response.json({ good: true });
  };
});
const get = (path, headers = {}) => worker.handle(new Request(`https://x.example${path}`, { headers }), env, { waitUntil: (p) => p }, cache);
const same = { "Sec-Fetch-Site": "same-origin" };

// --- Tests ------------------------------------------------------------------------------------------------------------
test("each catalog receives its key in its own way, and the browser never sees one", async () => {
  const ask = async (path) => { calls = []; const a = await get(`/_catalog/${path}`, same); assert.equal(a.status, 200, path); return { text: await a.text(), ...calls.at(-1) }; };
  const found = [
    await ask("mal/manga/12?fields=mean,rank"), await ask("mangadex/manga?limit=10&title=x&contentRating[]=safe&contentRating[]=suggestive"),
    await ask("mangadex/manga/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee/feed?limit=500&order[chapter]=asc&translatedLanguage[]=en"),
    await ask("comicvine/volume/4050-30/?format=json&field_list=id&api_key=worker"), await ask("metron/issue/?cv_id=5"),
  ];
  assert.equal(found[0].headers["X-MAL-CLIENT-ID"], KEYS.mal);
  assert.deepEqual(found[1].url.searchParams.getAll("contentRating[]"), ["safe", "suggestive"]);
  assert.equal(found[3].url.searchParams.get("api_key"), KEYS.comicvine);
  assert.equal(atob(found[4].headers.Authorization.replace("Basic ", "")), KEYS.metron);
  const all = found.map((f) => f.text).join() + [...store].map(([k, v]) => k + new TextDecoder().decode(v.body)).join();
  for (const key of Object.values(KEYS).filter(Boolean)) assert.ok(!all.includes(key), key);
});

test("only the paths that the templates use", async () => {
  for (const path of ["mal/users/@me", "mangadex/user/me", "comicvine/search/", "metron/collection/", "porn/api/xhamster/search/x", "porn/videos/1", "porn/health"]) {
    assert.equal((await get(`/_catalog/${path}`, same)).status, 403, path);
  }
});

test("Comic Vine says 200 for a wrong key or too many requests: an error, not kept", async () => {
  comicStatus = 107;
  assert.equal((await get("/_catalog/comicvine/volumes/?format=json", same)).status, 502);
  comicStatus = 1;
  assert.equal((await get("/_catalog/comicvine/volumes/?format=json", same)).status, 200);
});

test("no title about minors: a blocked video never leaves the Worker", async () => {
  const all = [CLEAN, BLOCKED, NAMED];
  const list = await (await get("/_catalog/porn/videos?page=1", same)).json();
  assert.deepEqual(list, { items: [CLEAN], page: 1, hasNext: false, total: null });
  const found = await (await get(`/_catalog/porn/videos/${CLEAN.id}`, same)).json();
  assert.deepEqual(found.related, [CLEAN]);
  assert.deepEqual((await (await get("/_catalog/porn/channels/studio", same)).json()).videos.items, [CLEAN]);
  for (const v of [BLOCKED, NAMED]) assert.equal((await get(`/_catalog/porn/videos/${v.id}`, same)).status, 404);
  current = site("adult");
  assert.equal((await get(`/title/${CLEAN.id}`)).status, 200);
  for (const v of [BLOCKED, NAMED]) assert.equal((await get(`/title/${v.id}`)).status, 404);
  for (const id of ["1", "xh-", "zz-12345678"]) assert.equal((await get(`/title/${id}`)).status, 404, id);
  const sitemap = await (await get("/sitemap.xml")).text();
  for (const v of all) assert.equal(sitemap.includes(`/title/${v.id}<`), v === CLEAN, v.id);
});

test("the porn_worker: only by the service binding, with its key, for the pages of the same domain", async () => {
  const answer = await get("/_catalog/porn/videos?tag=anal&tag=pov&sort=top&page=2&api=x", same);
  assert.equal(answer.status, 200);
  assert.equal(String(asked[0].search), "?page=2&sort=top&tag=anal&tag=pov");
  assert.ok(!JSON.stringify([...answer.headers]).includes("porn-secret") && !(await answer.text()).includes("porn-secret"));
  assert.equal(calls.length, 0); // never by an address on the Internet
  await get("/_catalog/porn/videos?sort=top&tag=anal&tag=pov&page=2", same);
  assert.equal(asked.length, 1); // the second one comes from the cache
  assert.equal((await get("/_catalog/porn/videos")).status, 403);
  const without = await worker.handle(new Request("https://x.example/_catalog/porn/videos", { headers: same }), { ...env, PORN_API: undefined }, { waitUntil: (p) => p }, cache);
  assert.equal(without.status, 404);
});

test("the safety list of the Worker is the list of the templates", async () => {
  const list = (text) => text.replace(/\r/g, "").match(/const BLOCKED_TAGS[\s\S]*?\/i;/)[0];
  const mine = list(readFileSync(join(base, "worker/src/safety.ts"), "utf8"));
  for (const c of ["ADULT", "ANIME-ADULT", "MANGA-MANHWA-WEBSTOON-ADULT", "COMICS-ADULT"]) {
    for (const n of [1, 2]) assert.equal(list(readFileSync(join(base, `${c}/TEMPLATE_${n}/src/catalog/safety.ts`), "utf8")), mine, `${c} ${n}`);
  }
  assert.ok(safety.isBlocked(["A high school story"], []) && !safety.isBlocked(["An office story"], ["Vampire"]));
});

test("manga: the SEO page, the reader without Google, hidden and unknown titles", async () => {
  current = site("manga", { hidden: [{ catalog: "anilist", id: "9" }] });
  anilist = [media(1), media(2), media(9), media(5, { isAdult: true }), media(6, { type: "ANIME" })];
  const html = await (await get("/title/1")).text();
  assert.match(html, /<title>Title 1 \| Site<\/title>/);
  assert.match(html, /"@type":"ComicSeries","name":"Title 1"/);
  assert.match(html, /<h1>Title 1<\/h1><p>Plain text\.<\/p>/);
  assert.match(html, /<a href="\/title\/2">/);
  assert.doesNotMatch(html, /\/title\/(5|6|9)"/);
  assert.match(await (await get("/title/1/3")).text(), /content="noindex"/);
  assert.equal((await get("/title/9")).status, 410);
  for (const id of ["5", "6", "777", "abc"]) assert.equal((await get(`/title/${id}`)).status, 404, id);
  assert.match(await (await get("/")).text(), /<a href="\/title\/1">Title 1<\/a>/);
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.match(sitemap, /\/title\/2</);
  assert.doesNotMatch(sitemap, /\/anime\/|\/title\/(5|6|9)</);
});

test("adult manga and anime: the rule on titles, synonyms, texts and all the tags", async () => {
  current = site("manga_adult");
  const adult = (id, more) => media(id, { isAdult: true, ...more });
  anilist = [adult(1), adult(2, { tags: [{ name: "School" }] }), adult(3, { synonyms: ["Loli x"] }), adult(4, { description: "She is 16 years old." }), media(5)];
  assert.equal((await get("/title/1")).status, 200);
  for (const id of [2, 3, 4, 5]) assert.equal((await get(`/title/${id}`)).status, 404, String(id));
  assert.doesNotMatch(await (await get("/")).text(), /\/title\/[2-5]"/);
});

test("comics for all ages: never the adult publishers", async () => {
  current = site("comics");
  assert.equal((await get("/title/32")).status, 200);
  for (const id of ["33", "404"]) assert.equal((await get(`/title/${id}`)).status, 404, id);
  assert.doesNotMatch(await (await get("/")).text(), /\/title\/33"/);
});

test("adult comics: only the permitted publishers, and the rule", async () => {
  current = site("comics_adult");
  assert.equal((await get("/title/30")).status, 200);
  assert.equal((await get("/title/32")).status, 404);
  const home = await (await get("/")).text();
  assert.match(home, /\/title\/30"/);
  assert.doesNotMatch(home, /\/title\/(31|32)"/);
});
