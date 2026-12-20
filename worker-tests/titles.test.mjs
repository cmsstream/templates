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
const KEYS = { mal: "mal-secret", mangadex: "", comicvine: "cv-secret", metron: "user:pass-secret", adultembed: "ae-secret", pornapi: "pa-secret" };
const HOSTS = { mal: "api.myanimelist.net/v2", mangadex: "api.mangadex.org", comicvine: "comicvine.gamespot.com/api", metron: "metron.cloud/api", adultembed: "adultembed.com/api", pornapi: "pornapi.sbs/wp-json/video-library/v1" };
const env = { ASSETS, CMS_URL: "https://cms.example", CMS_WORKER_KEY: "wk",
  CATALOGS: JSON.stringify(Object.entries(KEYS).map(([format, key]) => ({ format, url: `https://${HOSTS[format]}`, ...(key ? { key } : {}) }))) };
const media = (id, more = {}) => ({
  id, type: "MANGA", isAdult: false, title: { english: `Title ${id}` }, synonyms: [], description: "Plain <i>text</i>.", genres: ["Drama"], tags: [],
  coverImage: { extraLarge: "https://img/c.jpg" }, startDate: { year: 2020 }, ...more });
const volume = (id, publisher, more = {}) => ({ id, name: `Series ${id}`, image: { medium_url: "https://img/v.jpg" }, deck: "Deck.", start_year: "1999", publisher: { id: 1, name: publisher }, ...more });
const video = (id, more = {}) => ({ id, title: `Video ${id}`, description: "Neutral.", published_at: "2024-05-01T10:00:00Z", tags: ["Couple"], categories: [], ...more });
const CLEAN = video(1), BLOCKED = video(2, { tags: ["Teen"] }), CATEGORY = video(3, { categories: [{ name: "Schoolgirl", slug: "x" }] });

let calls, cache, store, current, anilist, comicStatus;
beforeEach(() => {
  calls = []; store = new Map(); comicStatus = 1; anilist = [media(1)];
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
    if (url.host === "pornapi.sbs") {
      const all = [CLEAN, video(2, { tags: ["barely-legal"] }), video(3, { channel: { name: "TeenStudio" } })];
      if (path.endsWith("/v1/videos")) return Response.json({ items: all, pagination: { total: 3, has_next: false } });
      const found = all.find((v) => path.endsWith(`/v1/videos/${v.id}`));
      return Response.json(found ? { ...found, title: "Second source" } : {}, { status: found ? 200 : 404 });
    }
    if (url.host === "adultembed.com") {
      const all = [CLEAN, BLOCKED, CATEGORY];
      if (path === "/api/v1/search" || path.endsWith("/related")) return Response.json({ total: 3, next_page: null, results: all });
      if (path === "/api/taxonomy/tags/") return Response.json({ count: 2, results: [{ name: "Couple" }, { name: "Teen" }] });
      const found = all.find((v) => path === `/api/v1/videos/${v.id}`);
      return Response.json(found ?? { error: {} }, { status: found ? 200 : 404 });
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
    await ask("comicvine/volume/4050-30/?format=json&field_list=id&api_key=worker"), await ask("metron/issue/?cv_id=5"), await ask("adultembed/taxonomy/tags/?per_page=200"), await ask("pornapi/videos?page=1&key=x"),
  ];
  assert.equal(found[0].headers["X-MAL-CLIENT-ID"], KEYS.mal);
  assert.deepEqual(found[1].url.searchParams.getAll("contentRating[]"), ["safe", "suggestive"]);
  assert.equal(found[3].url.searchParams.get("api_key"), KEYS.comicvine);
  assert.equal(atob(found[4].headers.Authorization.replace("Basic ", "")), KEYS.metron);
  assert.equal(found[5].headers["X-API-Key"], KEYS.adultembed);
  assert.equal(found[6].headers.Authorization, `Bearer ${KEYS.pornapi}`);
  assert.equal(found[6].url.search, "?page=1");
  assert.deepEqual(JSON.parse(found[6].text).items.map((v) => v.id), [1]);
  assert.deepEqual(JSON.parse(found[5].text).results, [{ name: "Couple" }]);
  const all = found.map((f) => f.text).join() + [...store].map(([k, v]) => k + new TextDecoder().decode(v.body)).join();
  for (const key of Object.values(KEYS).filter(Boolean)) assert.ok(!all.includes(key), key);
});

test("only the paths that the templates use", async () => {
  for (const path of ["mal/users/@me", "mangadex/user/me", "comicvine/search/", "metron/collection/", "adultembed/stats/", "adultembed/v1/videos/1/get-embed/", "pornapi/player/1", "pornapi/stats"]) {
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
  for (const path of ["search?page=1", "videos/1/related?limit=12"]) {
    assert.deepEqual(await (await get(`/_catalog/adultembed/v1/${path}`, same)).json(), { total: 3, next_page: null, results: [CLEAN] });
  }
  assert.equal((await get("/_catalog/adultembed/v1/videos/1", same)).status, 200);
  for (const id of [2, 3]) assert.equal((await get(`/_catalog/adultembed/v1/videos/${id}`, same)).status, 404);
  current = site("adult");
  assert.equal((await get("/title/1")).status, 200);
  assert.match(await (await get("/title/pa-1")).text(), /<title>Second source/);
  for (const id of [2, 3, "pa-2", "pa-3", "pa-", "pb-1"]) assert.equal((await get(`/title/${id}`)).status, 404, id);
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.match(sitemap, /\/title\/pa-1</);
  assert.doesNotMatch(sitemap, /\/title\/pa-[23]</);
  assert.match(sitemap, /\/title\/1</);
  assert.doesNotMatch(sitemap, /\/title\/[23]</);
});

test("the safety list of the Worker is the list of the templates", async () => {
  const list = (text) => text.replace(/\r/g, "").match(/const BLOCKED_TAGS[\s\S]*?\/i;/)[0];
  const mine = list(readFileSync(join(base, "worker/src/safety.ts"), "utf8"));
  for (const c of ["ADULT", "ANIME-ADULT", "MANGA-MANHWA-WEBSTOON-ADULT", "COMICS-ADULT"]) {
    for (const n of [1, 2]) assert.equal(list(readFileSync(join(base, `${c}/TEMPLATE_${n}/src/catalog/safety.ts`), "utf8")), mine, `${c} ${n}`);
  }
  assert.ok(safety.isBlocked(["Three Teeneagers"], []) && safety.isBlocked([], ["teeny"])); // also the words written wrong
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

// --- cms_manga_api ------------------------------------------------------------------------------------------------------
const manga = (id, more = {}) => ({ id, title: `Manga ${id}`, title_romanized: null, photo: `/uploads/${id}.webp`, genres: ["Action"], is_adult: false, ...more });
const MANGA_API = "https://manga.example";
const mangaEnv = { ...env, CATALOGS: JSON.stringify([{ name: "m", format: "cms_manga_api", url: `${MANGA_API}/` }]) };
function mangaApi() {
  const before = globalThis.fetch;
  const askManga = (url) => {
    const path = url.pathname;
    if (path === "/api/manga/section/latest-updates") {
      const first = url.searchParams.get("page") === "1";
      return Response.json({ manga_list: !first ? [] : [manga(1), manga(2, { genres: ["Loli"] }), manga(3, { is_adult: true, genres: ["Romance"] }),
        manga(4, { is_adult: true, genres: ["School Life"] }), manga(5)], pagination: { next_cursor: "x" } });
    }
    if (path === "/api/manga/77/chapters/list") return Response.json([{ id: 700, chapter_number: 1, page_count: 2, language: "en", uploader_id: "secret-person" }]);
    if (path === "/api/manga/78/chapters/list") return Response.json([]);
    if (path === "/api/uploads/700/images") return Response.json({ manga: manga(77), images: [{ url: "/chapters/a/001.webp", w: 1, h: 2, filename: "001.webp" }] });
    if (path === "/view-all/latest-updates.data") return Response.json([{ _1: 2 }, "a", "b"]);
    if (path.startsWith("/chapters/") || path.startsWith("/uploads/")) {
      return new Response(`image:${path}`, { headers: { "Content-Type": "image/webp" } });
    }
    return new Response("<title>Just a moment...</title>", { status: 403 });
  };
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    // The CMS relay (public_manga): the Worker asks the CMS with the key of the Workers, the CMS asks the API.
    if (url.origin === "https://cms.example" && url.pathname === "/api/catalog/public/manga") {
      if (init?.headers?.["X-Worker-Key"] !== "wk") return Response.json({ error: "Not permitted" }, { status: 403 });
      const params = new URLSearchParams(url.search), path = params.get("path");
      for (const name of ["path", "name"]) params.delete(name);
      return askManga(new URL(`${MANGA_API}${path}${params.size ? `?${params}` : ""}`));
    }
    // The CMS relay of the pictures (public_manga_image -> the media service of the VPS).
    if (url.origin === "https://cms.example" && url.pathname === "/api/catalog/public/manga-image") {
      if (init?.headers?.["X-Worker-Key"] !== "wk") return Response.json({ error: "Not permitted" }, { status: 403 });
      return askManga(new URL(`${MANGA_API}${url.searchParams.get("path")}`));
    }
    if (url.origin === MANGA_API) return askManga(url);
    return before(input, init);
  };
}
const getManga = (path, headers = {}) => worker.handle(new Request(`https://x.example${path}`, { headers }), mangaEnv, { waitUntil: (p) => p }, cache);
// Without the key of the CMS (tests, a deploy by hand): the Worker asks the API directly.
const getMangaDirect = (path, headers = {}) => worker.handle(new Request(`https://x.example${path}`, { headers }),
  { ...mangaEnv, CMS_WORKER_KEY: "" }, { waitUntil: (p) => p }, cache);

test("cms_manga_api: complete picture addresses, only the needed fields, only its paths", async () => {
  current = site("manga"); mangaApi();
  const ask = async (path) => getManga(`/_catalog/cms_manga_api${path}`, same);
  const list = await (await ask("/api/manga/section/latest-updates?page=1&limit=28")).json();
  assert.deepEqual(list.manga_list.map((m) => m.id), [1, 3, 5]); // no Loli, no adult title that breaks the rule
  assert.equal(list.manga_list[0].photo, "/_media/uploads/1.webp");
  const images = await (await ask("/api/uploads/700/images")).json();
  assert.deepEqual(images.images, [{ url: "/_media/chapters/a/001.webp", w: 1, h: 2 }]);
  assert.doesNotMatch(await (await ask("/api/manga/77/chapters/list")).text(), /secret-person/);
  assert.equal((await ask("/view-all/latest-updates.data?_routes=pages%2FViewAllPage")).status, 200);
  for (const path of ["/api/manga/77/collections", "/uploads/1.webp", "/api/users"]) assert.equal((await ask(path)).status, 403, path);
  assert.equal((await ask("/api/uploads/999/images")).status, 502); // a Cloudflare challenge in place of JSON
});

test("cms_manga_api: with the key of the CMS the Worker asks the CMS relay, not the API", async () => {
  current = site("manga"); mangaApi();
  const inner = globalThis.fetch, sent = [];
  globalThis.fetch = async (input, init) => {
    sent.push({ url: new URL(String(input)), headers: init?.headers ?? {} });
    return inner(input, init);
  };
  const list = await (await getManga("/_catalog/cms_manga_api/api/manga/section/latest-updates?page=2&limit=28", same)).json();
  assert.deepEqual(list.manga_list, []); // page 2 of the fake API
  const relayCall = sent.find((c) => c.url.pathname === "/api/catalog/public/manga");
  assert.ok(relayCall, "the CMS relay was asked");
  assert.equal(relayCall.url.origin, "https://cms.example");
  assert.equal(relayCall.url.searchParams.get("name"), "m");
  assert.equal(relayCall.url.searchParams.get("path"), "/api/manga/section/latest-updates");
  assert.equal(relayCall.url.searchParams.get("page"), "2");
  assert.equal(relayCall.url.searchParams.get("limit"), "28");
  assert.deepEqual(relayCall.headers, { Accept: "application/json", "X-Worker-Key": "wk" });
  assert.equal(sent.some((c) => c.url.origin === MANGA_API), false); // the API itself is not asked by the Worker
});

test("cms_manga_api: the pictures (/chapters, /uploads, covers) go through the CMS relay on this domain", async () => {
  current = site("manga"); mangaApi();
  const inner = globalThis.fetch, sent = [];
  globalThis.fetch = async (input, init) => {
    sent.push({ url: new URL(String(input)), headers: init?.headers ?? {} });
    return inner(input, init);
  };
  const first = await getManga("/_media/chapters/a/001.webp", same);
  assert.equal(first.status, 200);
  assert.equal(first.headers.get("Content-Type"), "image/webp");
  assert.match(first.headers.get("Cache-Control"), /public, max-age=604800/);
  assert.equal(await first.text(), "image:/chapters/a/001.webp");
  assert.equal(await (await getManga("/_media/chapters/a/001.webp", same)).text(), "image:/chapters/a/001.webp"); // cache: one call
  const relay = sent.filter((c) => c.url.pathname === "/api/catalog/public/manga-image");
  assert.equal(relay.length, 1);
  assert.equal(relay[0].url.origin, "https://cms.example");
  assert.equal(relay[0].url.searchParams.get("path"), "/chapters/a/001.webp");
  assert.deepEqual(relay[0].headers, { Accept: "image/*", "X-Worker-Key": "wk" });
  assert.equal(sent.some((c) => c.url.origin === MANGA_API), false);
  assert.equal((await getManga("/_media/uploads/cover_1.jpg", same)).status, 200); // a cover: the same way
  for (const path of ["/_media/api/manga/section", "/_media/chapters/../secret.webp", "/_media/chapters/a/001.svg"]) {
    assert.equal((await getManga(path, same)).status, 403, path);
  }
  assert.equal((await getManga("/_media/chapters/a/001.webp")).status, 403); // only for the pages of this domain
});

test("cms_manga_api: without the key of the CMS the pictures are asked directly from the API link", async () => {
  mangaApi();
  const inner = globalThis.fetch, sent = [];
  globalThis.fetch = async (input, init) => {
    sent.push(new URL(String(input)));
    return inner(input, init);
  };
  const answer = await getMangaDirect("/_media/chapters/a/002.webp", same);
  assert.equal(answer.status, 200);
  assert.equal(await answer.text(), "image:/chapters/a/002.webp");
  assert.equal(sent[0].toString(), "https://manga.example/chapters/a/002.webp");
});

test("cms_manga_api: without the key of the CMS the Worker asks the API with the headers of a browser fetch", async () => {
  current = site("manga"); mangaApi();
  const inner = globalThis.fetch, sent = [];
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    if (url.host === "manga.example") sent.push({ url, headers: init?.headers ?? {} });
    return inner(input, init);
  };
  await getMangaDirect("/_catalog/cms_manga_api/api/manga/section/latest-updates?page=1&limit=28", same);
  const asked = sent[0];
  assert.ok(asked, "the API was asked");
  assert.match(asked.headers["User-Agent"], /^Mozilla\/5\.0 \(Windows NT 10\.0; Win64; x64\) AppleWebKit\/537\.36/);
  assert.equal(asked.headers["Accept"], "application/json, text/plain, */*");
  assert.equal(asked.headers["Accept-Language"], "en-US,en;q=0.9");
  assert.equal(asked.headers["Referer"], "https://manga.example/");
  assert.equal(asked.headers["Sec-Fetch-Site"], "same-origin");
  assert.equal(asked.headers["Sec-Fetch-Mode"], "cors");
  assert.equal(asked.headers["Sec-Fetch-Dest"], "empty");
});

test("cms_manga_api: the log marks Cloudflare's block page (Attention Required) as a challenge", async () => {
  globalThis.fetch = async () => new Response(
    "<!DOCTYPE html><html><head><title>Attention Required! | Cloudflare</title></head></html>",
    { status: 403, headers: { "Content-Type": "text/html; charset=UTF-8" } });
  const lines = [], real = console.log;
  console.log = (line) => lines.push(line);
  try {
    await getManga("/_catalog/cms_manga_api/api/uploads/701/images", same);
  } finally {
    console.log = real;
  }
  const [line] = lines.map((l) => JSON.parse(l));
  assert.equal(line.status, 403);
  assert.equal(line.type, "text/html; charset=UTF-8");
  assert.equal(line.challenge, true);
});

test("cms_manga_api: the SEO pages and the sitemap ask it, not AniList", async () => {
  current = site("manga", { hidden: [{ catalog: "cms_manga_api", id: "5" }] }); mangaApi();
  const page = await (await getManga("/title/1")).text();
  assert.match(page, /Manga 1 \| /);
  assert.match(page, /https:\/\/x\.example\/_media\/uploads\/1\.webp/);
  assert.match(await (await getManga("/title/77")).text(), /Manga 77 \| /); // not in the lists: from its first chapter
  assert.equal((await getManga("/title/5")).status, 410);
  assert.equal((await getManga("/title/3")).status, 404); // adult
  assert.equal((await getManga("/title/78")).status, 404); // no chapter
  const map = await (await getManga("/sitemap.xml")).text();
  assert.match(map, /\/title\/1</);
  assert.doesNotMatch(map, /\/title\/(2|3|4|5)</);
});

test("cms_manga_api, 18+: only adult titles that pass the rule", async () => {
  current = site("manga_adult"); mangaApi();
  const map = await (await getManga("/sitemap.xml")).text();
  assert.match(map, /\/title\/3</);
  assert.doesNotMatch(map, /\/title\/(1|2|4|5)</);
  assert.equal((await getManga("/title/1")).status, 404);
  assert.doesNotMatch(await (await getManga("/title/4")).text(), /Manga 4/); // blocked: no SEO text
});

test("a chapter number with a dot: the page and its data file", () => {
  assert.equal(worker.keyedAssetPath("/title/17/4.2"), "/title/_/_");
  assert.equal(worker.keyedAssetPath("/title/17/4.2.txt"), "/title/_/_.txt");
  assert.equal(worker.keyedAssetPath("/title/17/4.txt"), "/title/_/_.txt");
});

test("the log has one line for each call to an API, with the answer and never the key", async () => {
  current = site("manga"); mangaApi();
  const lines = [], real = console.log;
  console.log = (line) => lines.push(line);
  try {
    await getManga("/_catalog/cms_manga_api/api/uploads/700/images", same);
    await getManga("/_catalog/cms_manga_api/api/uploads/700/images", same); // from the cache: no line
    await getManga("/_catalog/cms_manga_api/api/uploads/999/images", same);
    const before = globalThis.fetch;
    globalThis.fetch = async (input, init) => (String(input).includes("comicvine") ? Response.json({ status_code: 100, error: `bad ${KEYS.comicvine}` }) : before(input, init));
    await get("/_catalog/comicvine/volumes/?format=json", same);
  } finally {
    console.log = real;
  }
  const [good, challenged, keyed] = lines.map((l) => JSON.parse(l));
  assert.equal(lines.length, 3);
  assert.deepEqual([good.asked, good.status, good.challenge], ["/api/uploads/700/images", 200, false]);
  assert.match(good.answer, /001\.webp/);
  assert.deepEqual([challenged.status, challenged.challenge], [403, true]);
  assert.match(keyed.answer, /bad \*\*\*/);
  for (const key of Object.values(KEYS).filter(Boolean)) assert.ok(!lines.join("").includes(key), key);
});
