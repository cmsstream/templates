// Tests of the Worker of the static templates (worker/src). Run in TEMPLATES: node --test worker-tests/
// A fake Cloudflare (assets, cache), a fake CMS and a fake AniList: no network, no build.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { beforeEach, test } from "node:test";

// --- Load worker/src and kit/ (TypeScript) -------------------------------------------------------------------------
const root = new URL("..", import.meta.url);
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root))("typescript");
const out = mkdtempSync(join(tmpdir(), "worker-"));
const files = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
const base = new URL(".", root).pathname.replace(/^\/([A-Za-z]:)/, "$1");
for (const file of [...files(join(base, "worker/src")), ...files(join(base, "kit"))].filter((f) => /\.(ts|json)$/.test(f))) {
  const target = join(out, relative(base, file)).replace(/\.ts$/, ".mjs");
  mkdirSync(dirname(target), { recursive: true });
  if (file.endsWith(".json")) continue;
  let source = readFileSync(file, "utf8").replace(/import (\w+) from "\.\/(\w+)\.json";/, (_, name, json) =>
    `const ${name} = ${readFileSync(join(dirname(file), `${json}.json`), "utf8")};`);
  source = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  writeFileSync(target, source.replace(/from "(\.{1,2}\/[^"]+?)"/g, (_, p) => `from "${p}.mjs"`));
}
const worker = await import(pathToFileURL(join(out, "worker/src/index.mjs")).href);

// --- Fakes -----------------------------------------------------------------------------------------------------------
const SHELL = (title) => `<!DOCTYPE html><html><head><meta charset="utf-8"/><title> </title><link rel="stylesheet" href="/_next/static/a.css"/></head>`
  + `<body><div id="kit-seo" class="min-h-screen" aria-busy="true"></div><script src="/_next/static/app.js"></script><!-- ${title} --></body></html>`;
const ASSET_FILES = {
  "/index.html": SHELL("home"), "/anime/_.html": SHELL("title"), "/anime/watch.html": SHELL("watch"),
  "/search.html": SHELL("search"), "/404.html": SHELL("not found"), "/_next/static/app.js": "app()",
  "/anime/_/__next._tree.txt": "tree", "/anime/watch/__next.anime/watch/__PAGE__.txt": "watch data",
};
const ASSETS = {
  asked: [],
  async fetch(request) {
    const path = new URL(typeof request === "string" ? request : request.url).pathname;
    this.asked.push(path);
    const found = ASSET_FILES[path] ?? ASSET_FILES[`${path === "/" ? "/index" : path}.html`];
    return found ? new Response(found, { status: 200 }) : new Response(ASSET_FILES["/404.html"], { status: 404 });
  },
};
const SITE = {
  host: "anime.example", name: "Anime Ex", category: "anime", age_group: "all", language: "de", description: "Anime auf Deutsch.",
  logo_url: "", icon_url: "", color: "#e9376b", dark: true, contact: "a@b.co", legal: "", shows_ads: false, style: "cyberpunk",
  ads: [], verify: [{ kind: "meta", name: "google-site-verification", content: "abc" }],
  search: { api: "anilist", adult: false, hidden: [999] }, hidden: [], analytics: null,
};
const ONE_PIECE = {
  id: 21, title: { english: "One Piece", romaji: "ONE PIECE" }, description: "Pirates <br>and <i>treasure</i>.",
  coverImage: { extraLarge: "https://img/op.jpg" }, bannerImage: null, genres: ["Action", "Adventure"], seasonYear: 1999,
  format: "TV", episodes: null, nextAiringEpisode: { episode: 1181 }, isAdult: false,
};
let calls, sites, cache;
const env = { ASSETS, CMS_URL: "https://cms.example/" };
const ctx = { waitUntil: (p) => p };
beforeEach(() => {
  calls = []; sites = { "anime.example": SITE }; ASSETS.asked = [];
  const store = new Map();
  cache = { // like the Cloudflare cache: each read gives a new Response
    async match(k) { const e = store.get(k); return e && new Response(e.body, { status: e.status, headers: e.headers }); },
    async put(k, v) { store.set(k, { body: await v.arrayBuffer(), status: v.status, headers: [...v.headers] }); },
  };
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    calls.push(url);
    if (url.startsWith("https://cms.example/api/catalog/public/site")) {
      const host = new URL(url).searchParams.get("site");
      if (host === "down.example") return new Response("x", { status: 500 });
      return sites[host] ? Response.json(sites[host]) : new Response("{}", { status: 404 });
    }
    if (url === "https://graphql.anilist.co") {
      const { variables } = JSON.parse(init.body);
      if (variables.id === 21) return Response.json({ data: { Media: ONE_PIECE } });
      if (variables.id === 5) return Response.json({ data: { Media: { ...ONE_PIECE, id: 5, nextAiringEpisode: null, episodes: 0 } } });
      if ([113425, 110270, 666].includes(variables.id)) return Response.json({ data: { Media: { ...ONE_PIECE, id: variables.id, isAdult: true } } });
      if (variables.page) return Response.json({ data: { Page: { media: [ONE_PIECE, { id: 999, title: { romaji: "Hidden" } }] } } });
      return Response.json({ data: { Media: null } });
    }
    throw new Error(`unexpected fetch ${url}`);
  };
});
const get = (path, headers = {}) => worker.handle(new Request(`https://anime.example${path}`, { headers }), env, ctx, cache);

// --- Tests -----------------------------------------------------------------------------------------------------------
test("the loading state: the logo of the website on <html>, or its name if it has no logo", async () => {
  sites["logo.example"] = { ...SITE, host: "logo.example", logo_url: 'https://cdn.example/a.svg?x=1&y="2"', icon_url: "" };
  sites["name.example"] = { ...SITE, host: "name.example", name: 'My "Site"', logo_url: "", icon_url: "" };
  const read = async (host) => (await worker.handle(new Request(`https://${host}/`), env, ctx, cache)).text();
  const logo = await read("logo.example"), name = await read("name.example");
  assert.ok(logo.includes("--site-logo:url(&quot;https://cdn.example/a.svg?x=1&amp;y=\\&quot;2\\&quot;&quot;);--site-name:&quot;&quot;;"));
  assert.ok(name.includes("--site-logo:none;--site-name:&quot;My \\&quot;Site\\&quot;&quot;;"));
});

test("addresses: one page for all titles, and the data files of the app", () => {
  assert.equal(worker.assetPath("/anime/21"), "/anime/_");
  assert.equal(worker.assetPath("/anime/one-piece-21/"), "/anime/_/");
  assert.equal(worker.assetPath("/anime/21/__next._tree.txt"), "/anime/_/__next._tree.txt");
  assert.equal(worker.assetPath("/anime/watch"), "/anime/watch");
  assert.equal(worker.assetPath("/anime/watch/__next.anime.watch.__PAGE__.txt"), "/anime/watch/__next.anime/watch/__PAGE__.txt");
  assert.equal(worker.assetPath("/__next.__PAGE__.txt"), "/__next.__PAGE__.txt");
});

test("the home page: settings, style, SEO tags and links in the HTML; then from the cache", async () => {
  const page = await get("/");
  assert.equal(page.status, 200);
  assert.equal(page.headers.get("Referrer-Policy"), "same-origin"); // no Referer for the images of other sites (covers)
  const html = await page.text();
  assert.match(html, /<html lang="de" dir="ltr" style="[^"]*--brand:#e9376b[^"]*" data-style="cyberpunk" data-layout="standard" data-tone="dark">/);
  assert.match(html, /<title>Anime Ex<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/anime\.example\/"\/>/);
  assert.match(html, /<meta name="google-site-verification" content="abc"\/>/);
  assert.match(html, /window\.__SITE__=\{"host":"anime\.example"/);
  assert.match(html, /<div id="kit-seo"[^>]*><h1>Anime Ex<\/h1>.*<a href="\/anime\/21">One Piece<\/a>/);
  assert.match(html, /"@type":"WebSite"/);
  assert.equal((html.match(/<title>/g) || []).length, 1);
  const before = calls.length;
  assert.equal((await get("/")).status, 200);
  assert.equal(calls.length, before); // from the cache: no CMS and no AniList request
});

test("a title page: text, episodes as links, JSON-LD; hidden title 410; no episodes noindex", async () => {
  const html = await (await get("/anime/21")).text();
  assert.match(html, /<title>One Piece \| Anime Ex<\/title>/);
  assert.match(html, /<meta name="description" content="Pirates and treasure\."\/>/);
  assert.match(html, /<h1>One Piece<\/h1><p>Pirates and treasure\.<\/p>/);
  assert.match(html, /<a href="\/anime\/watch\?anime=21&amp;ep=50">Episode 50<\/a>/);
  assert.doesNotMatch(html, /ep=51"/); // at most 50 links
  assert.match(html, /"@type":"TVSeries","name":"One Piece"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /<meta property="og:image" content="https:\/\/img\/op\.jpg"\/>/);
  assert.ok(ASSETS.asked.includes("/anime/_"));
  const hidden = await get("/anime/999");
  assert.equal(hidden.status, 410);
  assert.match(await hidden.text(), /<meta name="robots" content="noindex"\/>/);
  assert.match(await (await get("/anime/5")).text(), /content="noindex"/);
  assert.equal((await get("/anime/777")).status, 404); // AniList has no such title
});

test("Redo of Healer and Interspecies Reviewers are normal titles; another 18+ title stays 404", async () => {
  for (const id of [113425, 110270]) assert.equal((await get(`/anime/${id}`)).status, 200);
  assert.equal((await get("/anime/666")).status, 404);
});

test("an anime website with a catalog key (MyAnimeList): the title and episode pages still open", async () => {
  const keyed = { ...env, CATALOGS: JSON.stringify([{ name: "mal", format: "mal", url: "https://api.myanimelist.net/v2", key: "k" }]) };
  for (const [path, file] of [["/anime/21", "/anime/_"], ["/anime/watch?anime=21&ep=1", "/anime/watch"], ["/", "/"]]) {
    ASSETS.asked = [];
    const answer = await worker.handle(new Request(`https://anime.example${path}`), keyed, ctx, cache);
    assert.equal(answer.status, 200, path);
    assert.deepEqual(ASSETS.asked, [file], path);
  }
});

test("an episode page and the other pages", async () => {
  const html = await (await get("/anime/watch?anime=21&ep=3")).text();
  assert.match(html, /<title>One Piece – Episode 3 \| Anime Ex<\/title>/);
  assert.match(html, /"@type":"TVEpisode"/);
  assert.match(html, /href="\/anime\/watch\?anime=21&amp;ep=2">Episode 2<\/a>/);
  assert.match(await (await get("/search?q=x")).text(), /<meta name="robots" content="noindex"\/>/);
  const missing = await get("/nothing-here");
  assert.equal(missing.status, 404);
});

test("files of the app come from the assets, without the settings", async () => {
  const file = await get("/_next/static/app.js?v=1");
  assert.equal(await file.text(), "app()");
  assert.equal(await (await get("/anime/watch/__next.anime.watch.__PAGE__.txt")).text(), "watch data");
  assert.equal(await (await get("/anime/180136/__next._tree.txt")).text(), "tree");
  assert.ok(!calls.some((u) => u.includes("cms.example")));
});

test("the data files of the app open with the names of a GitHub build and of a Windows build", async () => {
  const page = "/anime/21/__next.anime.$d$slug.__PAGE__.txt", watch = "/anime/watch/__next.anime.watch.__PAGE__.txt";
  const flat = "/anime/_/__next.anime.%24d%24slug.__PAGE__.txt", folders = "/anime/_/__next.anime/%24d%24slug/__PAGE__.txt";
  assert.deepEqual(worker.assetPaths(page), [flat, folders]);
  assert.deepEqual(worker.assetPaths(page.replaceAll("$", "%24")), [flat, folders]);
  assert.deepEqual(worker.assetPaths("/anime/21/__next._tree.txt"), ["/anime/_/__next._tree.txt"]);
  assert.deepEqual(worker.assetPaths("/anime/21.txt"), [worker.assetPath("/anime/21.txt")]);
  assert.equal((await get(page)).status, 404); // in no build
  try {
    ASSET_FILES[folders] = "title, Windows";
    assert.equal(await (await get(page)).text(), "title, Windows");
    ASSET_FILES[flat] = "title, GitHub";
    ASSET_FILES[watch] = "watch, GitHub";
    ASSETS.asked = [];
    assert.equal(await (await get(page)).text(), "title, GitHub");
    assert.equal(await (await get(watch)).text(), "watch, GitHub");
    assert.deepEqual(ASSETS.asked, [flat, watch]); // one request for each file online
  } finally {
    for (const name of [flat, folders, watch]) delete ASSET_FILES[name];
  }
});

test("robots.txt and sitemap.xml of each domain; hidden titles stay out", async () => {
  const robots = await (await get("/robots.txt")).text();
  assert.match(robots, /Sitemap: https:\/\/anime\.example\/sitemap\.xml/);
  assert.match(robots, /Disallow: \/search/);
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.match(sitemap, /<loc>https:\/\/anime\.example\/anime\/21<\/loc>/);
  assert.doesNotMatch(sitemap, /anime\/999/);
});

test("unknown domain 404, CMS down 503", async () => {
  sites = {};
  assert.equal((await get("/")).status, 404);
  const down = await worker.handle(new Request("https://down.example/"), env, ctx, cache);
  assert.equal(down.status, 503);
});

test("country, and the AniList cache only for the pages of this domain", async () => {
  const request = new Request("https://anime.example/api/country");
  request.cf = { country: "TN" };
  assert.deepEqual(await (await worker.handle(request, env, ctx, cache)).json(), { country: "TN" });
  const body = JSON.stringify({ query: "query ($id: Int) { Media(id: $id) { id } }", variables: { id: 21 } });
  const ask = (origin) => worker.handle(new Request("https://anime.example/_anilist", {
    method: "POST", body, headers: { Origin: origin, "Content-Type": "application/json" },
  }), env, ctx, cache);
  assert.equal((await ask("https://evil.example")).status, 403);
  const first = await ask("https://anime.example");
  assert.equal((await first.json()).data.Media.id, 21);
  const before = calls.length;
  await ask("https://anime.example");
  assert.equal(calls.length, before); // the second time from the cache
});

test("AniList refuses Workers: with the key of the CMS the Worker asks through the CMS", async () => {
  const direct = globalThis.fetch;
  const relayed = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url === "https://graphql.anilist.co") return Response.json({ errors: [{ message: "manually blocked" }] }, { status: 403 });
    if (url === "https://cms.example/api/catalog/public/anilist") {
      relayed.push(init.headers["X-Worker-Key"]);
      return direct("https://graphql.anilist.co", init);
    }
    return direct(input, init);
  };
  const keyed = { ...env, CMS_WORKER_KEY: "wk" };
  const page = await worker.handle(new Request("https://anime.example/anime/21"), keyed, ctx, cache);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<title>One Piece \| Anime Ex<\/title>/);
  assert.ok(relayed.length > 0 && relayed.every((k) => k === "wk"));
});

test("the catalog does not answer: the title page still shows (the browser loads the title), not a 404", async () => {
  const direct = globalThis.fetch;
  globalThis.fetch = async (input, init) => String(input) === "https://graphql.anilist.co"
    ? Response.json({ errors: [{ message: "manually blocked" }] }, { status: 403 })
    : direct(input, init);
  const page = await get("/anime/21");
  assert.equal(page.status, 200);
  assert.ok(ASSETS.asked.includes("/anime/_"));
});

test("NeverBlock: the ads of this website come from its own domain, signed, only for its zones", async () => {
  const popunder = `<script>var ad = { syndication_host: "s.pemsrv.com", idzone: 777 };</script><script src="https://a.pemsrv.com/popunder1000.js"></script>`;
  sites["anime.example"] = { ...SITE, never_block: "vabc", ads: [
    { id: 1, zone: "111", format: "exoclick.banner", code: "" }, { id: 2, zone: "222", format: "exoclick.native", code: "" },
    { id: 3, zone: "777", format: "exoclick.popunder", code: popunder }] };
  const direct = globalThis.fetch, asked = [];
  const zones = [
    { idzone: "111", type: "sticky_banner", data: { image: "http://static.exoclick.com/a.gif", url: "http://main.dyn.com/click.php?data=1", v_pos: "top", h_pos: "left", frequency_period: "1440", width: "468", height: "60" } },
    { idzone: "222", type: "native", data: { items: [{ image: "https://static.exoclick.com/b.jpg", url: "https://main.dyn.com/2", title: "T" }, { image: "x", url: "javascript:1" }] } }];
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    if (url.host === "syndication-adblock.exoclick.com") { asked.push({ url, headers: init.headers }); return Response.json(url.searchParams.get("zones[0][idzone]") === "111" ? { zones } : "ERROR: Zones do not exist"); }
    if (url.host === "ads.exoclick.com") return Response.json({ success: true, domain: "s.new-one.com" });
    if (url.host === "static.exoclick.com") return new Response("GIF", { headers: { "Content-Type": "image/gif" } });
    if (url.host === "a.pemsrv.com") return new Response(`load("https://s.pemsrv.com/x")`, { headers: { "Content-Type": "text/javascript" } });
    return direct(input, init);
  };
  const keyed = { ...env, CMS_WORKER_KEY: "wk" };
  const ask = (path, headers = {}) => worker.handle(new Request(`https://anime.example${path}`, { headers }), keyed, ctx, cache);
  const visitor = { "CF-Connecting-IP": "1.2.3.4", "User-Agent": "Browser", "Accept-Language": "fr", "Sec-Fetch-Site": "same-origin" };
  const found = await (await ask("/vabc/z?z=111,222,999", visitor)).json();
  assert.equal(asked[0].url.search, "?v=1&zones[0][idzone]=111&zones[1][idzone]=222&user_ip=1.2.3.4"); // not 999: another website
  assert.deepEqual(asked[0].headers, { "X-Forwarded-For": "1.2.3.4", Referer: "https://anime.example/", "User-Agent": "Browser", "Accept-Language": "fr" });
  assert.deepEqual([found[0].type, found[0].top, found[0].left, found[0].minutes, found[0].width, found[0].height], ["sticky_banner", true, true, 1440, 468, 60]);
  assert.deepEqual([found[1].items.length, found[1].items[0].title], [1, "T"]);
  assert.ok(!/exoclick|dyn\.com/.test(JSON.stringify(found))); // nothing that a filter list knows
  const { image, url } = found[0].items[0];
  const picture = await ask(image);
  assert.deepEqual([picture.status, picture.headers.get("Content-Type"), await picture.text()], [200, "image/gif", "GIF"]);
  const click = await ask(url);
  assert.deepEqual([click.status, click.headers.get("Location")], [302, "https://main.dyn.com/click.php?data=1"]);
  // Not an open proxy: an address that the Worker did not sign, or a signature of another kind
  const evil = Buffer.from("https://evil.example/").toString("base64url");
  for (const path of [`/vabc/c/${url.split("/")[3]}/${evil}`, `/vabc/c/x/${evil}`, image.replace("/i/", "/c/"), "/vabc/c/x/%%%", "/vabc/q"]) assert.equal((await ask(path)).status, 404, path);
  assert.equal((await ask("/vabc/z?z=111", { "Sec-Fetch-Site": "cross-site" })).status, 403);
  assert.deepEqual(await (await ask("/vabc/z?z=222", visitor)).json(), []); // ExoClick refuses: no ad, no error
  assert.deepEqual(await (await ask("/vabc/d")).json(), { domain: "s.new-one.com" });
  // The popunder: the domain of these days, and its script from this website
  const code = await (await ask("/vabc/x/3")).text();
  assert.match(code, /syndication_host: "s\.new-one\.com"/);
  assert.doesNotMatch(code, /pemsrv/);
  assert.equal(await (await ask(code.match(/src="([^"]+)"/)[1])).text(), `load("https://s.new-one.com/x")`);
  assert.equal((await ask("/vabc/x/1")).status, 404);
  // Not enabled, or no key: nothing
  assert.equal((await worker.handle(new Request("https://anime.example/vabc/d"), env, ctx, cache)).status, 404);
  sites["anime.example"] = { ...SITE, never_block: "" };
  cache.saved?.clear?.();
});

test("the website as an app: its manifest, the PNG icons of its logo, the tags of the iPhone only with a manifest link", async () => {
  const get = async (path) => worker.handle(new Request(`https://anime.example${path}`), env, ctx, cache);
  const icon_url = "https://logos.example/anime/anime-10.svg";
  sites["anime.example"] = { ...SITE, icon_url, theme: { background: "#0b0b0f" } };
  // A template without the PNG files: the logo as it is.
  let answer = await get("/manifest.webmanifest");
  assert.equal(answer.status, 200);
  assert.match(answer.headers.get("Content-Type"), /^application\/manifest\+json/);
  let app = await answer.json();
  assert.deepEqual(app.icons, [{ src: icon_url, sizes: "any" }]);
  assert.deepEqual([app.name, app.display, app.start_url, app.lang, app.theme_color, app.background_color],
    ["Anime Ex", "standalone", "/", "de", "#e9376b", "#0b0b0f"]);
  assert.doesNotMatch(await (await get("/search")).text(), /apple-/); // no manifest link: the page stays the same

  ASSET_FILES["/app-icons/anime-10-192.png"] = "png";
  const search = ASSET_FILES["/search.html"];
  ASSET_FILES["/search.html"] = search.replace("</head>", '<link rel="manifest" href="/manifest.webmanifest"/></head>');
  try {
    app = await (await get("/manifest.webmanifest")).json();
    assert.deepEqual(app.icons.map((i) => [i.src, i.sizes, i.purpose]), [
      ["/app-icons/anime-10-192.png", "192x192", "any"], ["/app-icons/anime-10-512.png", "512x512", "any"],
      ["/app-icons/anime-10-full-512.png", "512x512", "maskable"]]);
    const html = await (await get("/search?q=x")).text();
    assert.match(html, /<link rel="apple-touch-icon" href="\/app-icons\/anime-10-full-180\.png"\/>/);
    assert.match(html, /apple-mobile-web-app-title" content="Anime Ex"/);
  } finally {
    delete ASSET_FILES["/app-icons/anime-10-192.png"];
    ASSET_FILES["/search.html"] = search;
  }
});

test("after a publish: no saved page of the old build, and the browser asks for the page each time", async () => {
  const shell = ASSET_FILES["/index.html"];
  const files = (html) => html.match(/\/_next\/static\/\w+\.js/)[0];
  try {
    globalThis.BUILD = "one";
    const first = await get("/");
    assert.equal(first.headers.get("Cache-Control"), "no-cache");
    assert.equal(files(await first.text()), "/_next/static/app.js");
    globalThis.BUILD = "two"; // the new build has other files
    ASSET_FILES["/index.html"] = shell.replace("/_next/static/app.js", "/_next/static/new.js");
    assert.equal(files(await (await get("/")).text()), "/_next/static/new.js");
    const before = calls.length, asked = ASSETS.asked.length;
    const again = await get("/"); // the new page is saved too
    assert.equal(files(await again.text()), "/_next/static/new.js");
    assert.equal(again.headers.get("Cache-Control"), "no-cache");
    assert.deepEqual([calls.length, ASSETS.asked.length], [before, asked]);
  } finally {
    delete globalThis.BUILD;
    ASSET_FILES["/index.html"] = shell;
  }
});
