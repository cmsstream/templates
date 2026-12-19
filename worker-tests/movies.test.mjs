// Tests of the Worker for the Movies / TV templates: the catalogs with a secret key (keyed.ts) and the SEO pages (movies.ts).
// Run in TEMPLATES: node --test worker-tests/*.test.mjs   A fake Cloudflare, CMS, TMDB and OMDb: no network, no build.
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

// --- Fakes ------------------------------------------------------------------------------------------------------------
const SHELL = `<!DOCTYPE html><html><head><title> </title></head><body><div id="kit-seo" class="min-h-screen"></div></body></html>`;
const FILES = ["/__next.!KHNpdGUp.__PAGE__.txt", "/title/_/__next.!KHNpdGUp.title.$d$id.__PAGE__.txt", "/browse/films/__next.!KHNpdGUp.@modal.__DEFAULT__.txt"];
const PAGES = ["/", "/title/_", "/title/_/watch", "/browse/films", "/search"];
const ASSETS = { async fetch(request) {
  const path = new URL(typeof request === "string" ? request : request.url).pathname;
  const file = decodeURIComponent(path);
  if (FILES.includes(file)) { // like Cloudflare: another spelling of the address is redirected
    const right = file.split("/").map(encodeURIComponent).join("/");
    return path === right ? new Response("data") : new Response(null, { status: 307, headers: { Location: right } });
  }
  return new Response(SHELL, { status: PAGES.includes(path) ? 200 : 404 });
} };
const SITE = {
  host: "movies.example", name: "Lumen", category: "movies", age_group: "all", language: "fr", description: "Films et séries.", logo_url: "",
  icon_url: "", color: "#e50914", dark: true, contact: "a@b.co", legal: "", shows_ads: false, style: null, ads: [], verify: [], search: null,
  hidden: [{ catalog: "tmdb", id: "movie-9" }], analytics: null,
};
const FILM = (id, more = {}) => ({ id, title: `Film ${id}`, overview: "Un <b>rêve</b>.", poster_path: "/p.jpg", backdrop_path: "/b.jpg", release_date: "2010-07-15", ...more });
const TOKEN = "tmdb-secret-token", OMDB = "omdb-secret-key";
const env = { ASSETS, CMS_URL: "https://cms.example", CATALOGS: JSON.stringify([
  { name: "a", format: "tmdb", url: "https://api.themoviedb.org/3", key: TOKEN }, { name: "b", format: "omdb", url: "https://www.omdbapi.com", key: OMDB }]) };
const ctx = { waitUntil: (p) => p };
let calls, cache, store, tmdbStatus;
beforeEach(() => {
  calls = []; store = new Map(); tmdbStatus = 200;
  cache = {
    async match(k) { const e = store.get(k); return e && new Response(e.body, { status: e.status, headers: e.headers }); },
    async put(k, v) { store.set(k, { body: await v.arrayBuffer(), status: v.status, headers: [...v.headers] }); },
  };
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    calls.push({ url, headers: init?.headers ?? {} });
    if (url.host === "cms.example") return Response.json(SITE);
    if (url.host === "www.omdbapi.com") return Response.json({ Rated: "PG-13" });
    assert.equal(url.host, "api.themoviedb.org");
    if (tmdbStatus !== 200) return Response.json({ status_message: `bad ${TOKEN}` }, { status: tmdbStatus });
    const path = url.pathname.slice(2);
    if (path.startsWith("/discover/")) return Response.json({ results: [FILM(27205), FILM(9), FILM(5, { adult: true })] });
    if (path === "/movie/27205") return Response.json(FILM(27205, { genres: [{ name: "Action" }], recommendations: { results: [FILM(8), FILM(9)] } }));
    if (path === "/tv/1396") return Response.json({ id: 1396, name: "Série", overview: "Texte.", first_air_date: "2008-01-20", number_of_episodes: 62 });
    if (path === "/movie/5") return Response.json(FILM(5, { adult: true }));
    return Response.json({}, { status: 404 });
  };
});
const get = (path, headers = {}, more = env) => worker.handle(new Request(`https://movies.example${path}`, { headers }), more, ctx, cache);
const same = { "Sec-Fetch-Site": "same-origin" };
const asked = (host) => calls.filter((c) => c.url.host === host);

// --- Tests ------------------------------------------------------------------------------------------------------------
test("addresses: one page for all titles, the player, and the data files of the app", () => {
  const at = worker.keyedAssetPath;
  assert.equal(at("/title/movie-27205"), "/title/_");
  assert.equal(at("/title/tv-1396/watch"), "/title/_/watch");
  assert.equal(at("/title/17/17001"), "/title/_/_");
  assert.equal(at("/title/_/_"), "/title/_/_");
  assert.equal(at("/title/17/17001/__next._tree.txt"), "/title/_/_/__next._tree.txt");
  assert.equal(at("/title/tv-1396/watch/__next._tree.txt"), "/title/_/watch/__next._tree.txt");
  assert.equal(at("/genre/Slice%20of%20Life"), "/genre/_");
  assert.equal(at("/title/17.txt"), "/title/_.txt");
  assert.equal(at("/title/17/17001.txt"), "/title/_/_.txt");
  assert.equal(at("/title/tv-5/watch.txt"), "/title/_/watch.txt");
  assert.equal(at("/genre/Drama.txt"), "/genre/_.txt");
  for (const same of ["/", "/publishers", "/browse/films", "/new", "/publishers/__next._tree.txt", "/publishers.txt", "/_next/static/a.js"]) assert.equal(at(same), same);
});

test("the data files have flat names on GitHub: 200 at once, no redirect", async () => {
  for (const path of ["/__next.!KHNpdGUp.__PAGE__.txt", "/title/movie-5/__next.!KHNpdGUp.title.$d$id.__PAGE__.txt", "/browse/films/__next.!KHNpdGUp.@modal.__DEFAULT__.txt"]) {
    assert.equal((await get(`${path}?_rsc=x`)).status, 200, path);
  }
});

test("the Worker adds the key; the browser and the cache never receive it", async () => {
  const answer = await get("/_catalog/tmdb/discover/movie?page=1&api_key=x&include_adult=true&callback=y", same);
  assert.equal(answer.status, 200);
  assert.match(answer.headers.get("Cache-Control"), /public, max-age=3600/);
  const [{ url, headers }] = asked("api.themoviedb.org");
  assert.equal(headers.Authorization, `Bearer ${TOKEN}`);
  assert.equal(url.search, "?include_adult=false&page=1"); // no adult titles, no unknown parameter
  const rated = await get("/_catalog/omdb?i=tt1375666&apikey=worker", same);
  assert.deepEqual(await rated.json(), { Rated: "PG-13" });
  assert.equal(asked("www.omdbapi.com")[0].url.searchParams.get("apikey"), OMDB);
  const seen = (await answer.text()) + JSON.stringify([...answer.headers, ...rated.headers])
    + [...store].map(([k, v]) => k + new TextDecoder().decode(v.body) + JSON.stringify(v.headers)).join();
  assert.ok(!seen.includes(TOKEN) && !seen.includes(OMDB));
  const before = calls.length;
  await get("/_catalog/tmdb/discover/movie?include_adult=true&page=1", same); // another order: the same answer
  assert.equal(calls.length, before);
});

test("not an open proxy: other websites, other methods and other paths are refused", async () => {
  const path = "/_catalog/tmdb/movie/27205";
  assert.equal((await get(path)).status, 403);
  assert.equal((await get(path, { "Sec-Fetch-Site": "cross-site", Referer: "https://movies.example/" })).status, 403);
  assert.equal((await get(path, { Referer: "https://movies.example.evil.com/" })).status, 403);
  assert.equal((await get(path, { Referer: "https://movies.example/" })).status, 200); // an old browser
  assert.equal((await worker.handle(new Request(`https://movies.example${path}`, { method: "POST", headers: same }), env, ctx, cache)).status, 403);
  for (const bad of ["tmdb/account", "tmdb/movie/27205/../../account", "tmdb/authentication/token/new", "tmdb//evil.com/x", "omdb/x"]) {
    assert.equal((await get(`/_catalog/${bad}`, same)).status, 403, bad);
  }
  assert.equal((await get("/_catalog/anilist/x", same)).status, 404);
  assert.equal((await get(path, same, { ...env, CATALOGS: undefined })).status, 404); // no key in the CMS
  assert.equal(asked("api.themoviedb.org").length, 1);
});

test("an error of the catalog: no secret, not kept", async () => {
  tmdbStatus = 401;
  const answer = await get("/_catalog/tmdb/movie/27205", same);
  assert.equal(answer.status, 502);
  assert.equal(answer.headers.get("Cache-Control"), "no-store");
  assert.ok(!(await answer.text()).includes(TOKEN));
  assert.equal(store.size, 0);
  tmdbStatus = 200;
  assert.equal((await get("/_catalog/tmdb/movie/27205", same)).status, 200);
});

test("title pages: text and JSON-LD for Google; hidden 410, adult and unknown 404; the player is not in Google", async () => {
  const page = await get("/title/movie-27205");
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.match(html, /<html lang="fr"/);
  assert.match(html, /<title>Film 27205 \| Lumen<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/movies\.example\/title\/movie-27205"\/>/);
  assert.match(html, /"@type":"Movie","name":"Film 27205"/);
  assert.match(html, /og:image" content="https:\/\/image\.tmdb\.org\/t\/p\/w1280\/b\.jpg"/);
  assert.match(html, /<h1>Film 27205<\/h1><p>Un rêve\.<\/p>/);
  assert.match(html, /<a href="\/title\/movie-8">/);
  assert.doesNotMatch(html, /title\/movie-9"/); // hidden by the admin
  assert.ok(!html.includes(TOKEN) && !html.includes(OMDB));
  assert.match(await (await get("/title/tv-1396")).text(), /"@type":"TVSeries","name":"Série".*"numberOfEpisodes":62/);
  assert.equal((await get("/title/movie-9")).status, 410);
  for (const id of ["movie-5", "movie-777", "abc"]) assert.equal((await get(`/title/${id}`)).status, 404, id);
  assert.match(await (await get("/title/movie-27205/watch")).text(), /name="robots" content="noindex"/);
});

test("home, browse, search, sitemap", async () => {
  const home = await (await get("/")).text();
  assert.match(home, /<h1>Lumen<\/h1>.*<a href="\/title\/movie-27205">Film 27205<\/a>/);
  assert.doesNotMatch(home, /title\/movie-(9|5)"/);
  assert.match(await (await get("/browse/films")).text(), /<a href="\/title\/movie-27205">/);
  assert.match(await (await get("/search?q=x")).text(), /content="noindex"/);
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.match(sitemap, /<loc>https:\/\/movies\.example\/title\/tv-27205<\/loc>/);
  assert.doesNotMatch(sitemap, /movie-9<|\/anime\//);
});

test("the catalog does not answer: the pages still show", async () => {
  tmdbStatus = 500;
  assert.equal((await get("/")).status, 200);
  assert.equal((await get("/title/movie-27205")).status, 200);
  assert.equal((await get("/sitemap.xml")).status, 200);
});
