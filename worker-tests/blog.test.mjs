// Tests of the blogs (worker/src/blog.ts and blog-code.ts). Run in TEMPLATES: node --test worker-tests/
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { beforeEach, test } from "node:test";

const root = new URL("..", import.meta.url);
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root))("typescript");
const out = mkdtempSync(join(tmpdir(), "worker-blog-"));
const files = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
const base = new URL(".", root).pathname.replace(/^\/([A-Za-z]:)/, "$1");
for (const file of [...files(join(base, "worker/src")), ...files(join(base, "kit"))].filter((f) => f.endsWith(".ts"))) {
  const target = join(out, relative(base, file)).replace(/\.ts$/, ".mjs");
  mkdirSync(dirname(target), { recursive: true });
  let source = readFileSync(file, "utf8").replace(/import (\w+) from "\.\/(\w+)\.json";/, (_, name, json) =>
    `const ${name} = ${readFileSync(join(dirname(file), `${json}.json`), "utf8")};`);
  source = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  writeFileSync(target, source.replace(/from "(\.{1,2}\/[^"]+?)"/g, (_, p) => `from "${p}.mjs"`));
}
const load = (name) => import(pathToFileURL(join(out, `worker/src/${name}.mjs`)).href);
const [{ handle }, { scopeCss, scopeSelector, postMarkup }, { blogWords }] = await Promise.all([load("index"), load("blog-code"), load("blog-words")]);

const P = "#cms-post#cms-post";
const SHELL = `<!DOCTYPE html><html><head><title></title></head><body><main><div id="kit-seo"></div></main></body></html>`;
const SITE = {
  host: "blog.example", name: "Obi Notes", category: "blog", age_group: "all", language: "en", description: "Anime worth your evening.",
  logo_url: "", icon_url: "", color: "#c2410c", dark: false, contact: "a@b.co", legal: "Text", shows_ads: false, style: "", ads: [], verify: [], search: null, hidden: [],
};
const summary = (slug, extra = {}) => ({
  slug, title: `Title ${slug}`, description: `About ${slug}`, cover: "", category: "guides", published: "2026-12-01T10:00:00+00:00",
  updated: "2026-12-01T10:00:00+00:00", minutes: 4, ...extra,
});
const KEY = "0123456789abcdef0123456789abcdef";
let posts, calls, store, site, down;
const env = { ASSETS: { fetch: async () => new Response(SHELL) }, CMS_URL: "https://cms.example" };
beforeEach(() => {
  calls = []; store = new Map(); site = SITE; down = false;
  posts = [summary("first", { title: "Cost: $& and <b>$$</b>" }), summary("second", { category: "lists" }), ...Array.from({ length: 13 }, (_, i) => summary(`p${i}`))];
  globalThis.fetch = async (input) => {
    const url = new URL(String(input));
    calls.push(url.pathname + url.search);
    if (url.pathname.endsWith("/site")) return url.searchParams.get("site") === SITE.host ? Response.json(site) : new Response("{}", { status: 404 });
    if (down) return new Response("x", { status: 500 });
    if (url.pathname.endsWith("/blog")) return Response.json({ posts, indexnow: KEY, categories: [{ slug: "guides", name: "Guides", description: "Start here." }, { slug: "lists", name: "Lists", description: "" }] });
    if (url.pathname.endsWith("/blog/post")) {
      const slug = url.searchParams.get("preview") === "good-token:1:2" ? "draft" : url.searchParams.get("slug");
      if (!slug) return new Response("{}", { status: 404 });
      return Response.json({ ...summary(slug), ...posts.find((p) => p.slug === slug), category_name: "Guides", html: "<p>Hello</p>", css: "", js: "" });
    }
    throw new Error(url.href);
  };
});
const cache = {
  async match(k) { const e = store.get(k); return e && new Response(e.body, { headers: e.headers }); },
  async put(k, v) { store.set(k, { body: await v.text(), headers: [...v.headers] }); },
};
async function get(path) {
  const waits = [];
  const answer = await handle(new Request(`https://blog.example${path}`), env, { waitUntil: (p) => waits.push(p) }, cache);
  await Promise.all(waits);
  return { status: answer.status, headers: answer.headers, text: await answer.text() };
}

test("the selectors of a post work only inside the post", () => {
  for (const [from, to] of [
    [".a > b", `${P} .a > b`], ["*", `${P} *`], ["body", P], ["html body .x", `${P} .x`], ["body > main", `${P} > main`], [":root", P],
    ["body::before", `${P}::before`], [".body", `${P} .body`], ["body-card", `${P} body-card`],
    ["body.dark .x", `:is(body.dark ${P}, ${P}.dark) .x`], [':root[data-t="a b"]', `:is(:root[data-t="a b"] ${P}, ${P}[data-t="a b"])`],
  ]) assert.equal(scopeSelector(from), to);
});

test("the CSS: media queries, keyframes, imports, comments and wrong braces", () => {
  const css = scopeCss(`@import url("https://f.co/a.css"); /* } */ h1, .b:is(.c, .d) { color: red } } nav{display:none}
    @media (max-width: 9px) { a { content: "}" } } @keyframes x { from { top: 0 } } i{background:url(data:x;{,)} .open{color:blue`);
  assert.match(css, /^@import url\("https:\/\/f\.co\/a\.css"\);/);
  for (const part of [`${P} h1,${P} .b:is(.c, .d){`, `${P} nav{display:none}`, `@media (max-width: 9px){${P} a{ content: "}" }}`, "@keyframes x{ from { top: 0 } }",
    `${P} i{background:url(data:x;{,)}`, `${P} .open{color:blue}`]) assert.ok(css.includes(part), `${part}\n---\n${css}`);
  assert.ok(!scopeCss("a{} </style><script>x").includes("</style>"));
});

test("a complete HTML document becomes the inside of a page", () => {
  const html = postMarkup({
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>T</title><link rel="icon" href="i"><link rel="stylesheet" href="f.css"><style>p{color:red}</style></head>`
      + `<body class="dark" onload="x()"><p>Hi</p><script>const s = "<body>";</script></body></html>`, css: "b{top:0}", js: "a('</script>')",
  });
  assert.equal(html, `<style>${P} p{color:red}\n${P} b{top:0}</style><object id="cms-post" class="dark"><link rel="stylesheet" href="f.css">`
    + `<p>Hi</p><script>const s = "<body>";</script></object><script>a('<\\/script>')\n</script>`);
  assert.match(postMarkup({ html: "<p>x</p>", css: " ", js: "" }), /^<object id="cms-post" class="bk-prose"><p>x<\/p><\/object>$/);
  assert.match(postMarkup({ html: "<p>x</p><!-- no end", css: "", js: "" }), /--><\/object>$/);
  assert.match(postMarkup({ html: "<textarea>x", css: "", js: "" }), /<\/textarea><\/object>$/);
});

test("home, pages and categories", async () => {
  const home = await get("/");
  assert.equal(home.status, 200);
  assert.ok(home.text.includes("Cost: $&amp; and &lt;b&gt;$$&lt;/b&gt;"));
  assert.equal(home.text.match(/<article /g).length, 13); // the newest and 12
  assert.match(home.text, /rel="next" href="\/\?page=2"/);
  assert.match(home.text, /<link rel="canonical" href="https:\/\/blog\.example\/"\/>/);
  const two = await get("/?page=2");
  assert.equal(two.text.match(/<article /g).length, 2);
  assert.match(two.text, /rel="prev" href="\/"/);
  for (const path of ["/?page=3", "/?page=x", "/category/none", "/none", "/a/b"]) assert.equal((await get(path)).status, 404, path);
  const lists = await get("/category/lists");
  assert.equal(lists.text.match(/<article /g).length, 1);
  assert.match(lists.text, /<title>Lists \| Obi Notes<\/title>/);
});

test("a post: the text is in the page, with the data for Google", async () => {
  const { text, status } = await get("/first");
  assert.equal(status, 200);
  for (const part of [`<object id="cms-post" class="bk-prose"><p>Hello</p></object>`, `<title>Cost: $&amp; and &lt;b&gt;$$&lt;/b&gt; | Obi Notes</title>`,
    `<meta property="og:type" content="article"/>`, `"@type":"BlogPosting"`, `<link rel="canonical" href="https://blog.example/first"/>`]) assert.ok(text.includes(part), part);
  assert.equal(text.match(/<h1/g).length, 1);
  assert.ok(!text.includes('content="noindex"'));
  assert.ok(!text.split("bk-section")[1].includes('href="/first"')); // not in its own "Read next"
});

test("an unknown address does not ask the CMS for a post", async () => {
  await get("/unknown");
  assert.ok(!calls.some((c) => c.includes("blog/post")));
});

test("a preview: never saved, never in Google", async () => {
  const { text, status, headers } = await get("/_preview/good-token:1:2");
  assert.equal(status, 200);
  assert.ok(text.includes("Preview of the CMS") && text.includes('content="noindex"'));
  assert.equal(headers.get("cache-control"), "private, no-store");
  assert.ok(![...store.keys()].some((k) => k.includes("_preview") || k.includes("post/")));
  assert.equal((await get("/_preview/bad")).status, 404);
});

test("search, sitemap, robots and the IndexNow proof", async () => {
  const found = await get("/search?q=SECOND%20list");
  assert.equal(found.text.match(/<article /g).length, 1);
  assert.ok(found.text.includes('content="noindex"'));
  assert.ok((await get(`/search?q=${encodeURIComponent('"><script>')}`)).text.includes('value="&quot;&gt;&lt;script&gt;"'));
  const map = await get("/sitemap.xml");
  assert.ok(map.text.includes("<loc>https://blog.example/second</loc><lastmod>2026-12-01</lastmod>") && map.text.includes("/category/guides"));
  assert.ok((await get("/robots.txt")).text.includes("Sitemap: https://blog.example/sitemap.xml"));
  assert.equal((await get(`/${KEY}.txt`)).text, KEY);
  assert.notEqual((await get(`/${KEY.replace("0", "f")}.txt`)).text, KEY.replace("0", "f"));
});

test("the JavaScript of a post asks TMDB without the token", async () => {
  const cms = globalThis.fetch, sent = [];
  globalThis.fetch = async (input, init) => {
    if (!String(input).startsWith("https://tmdb.example")) return cms(input, init);
    sent.push([String(input), init.headers.Authorization]);
    return Response.json({ results: [{ id: 1 }] });
  };
  const ask = async (path, more = {}, headers = { "Sec-Fetch-Site": "same-origin" }) => handle(new Request(`https://blog.example/_catalog/tmdb${path}`, { headers }), { ...env, ...more }, { waitUntil() {} }, cache);
  const keys = { CATALOGS: JSON.stringify([{ format: "tmdb", url: "https://tmdb.example/3", key: "secret-token" }]) };
  for (const path of ["/movie/popular", "/tv/top_rated", "/trending/all/day", "/movie/550/watch/providers", "/discover/movie?with_genres=28&vote_count.gte=500&api_key=mine"]) {
    const answer = await ask(path, keys);
    assert.equal(answer.status, 200, path);
    assert.ok(!(await answer.text()).includes("secret-token"));
  }
  assert.ok(sent.every(([url, key]) => key === "Bearer secret-token" && !url.includes("api_key")));
  for (const path of ["/account", "/movie/550/rating", "/authentication/token/new"]) assert.equal((await ask(path, keys)).status, 403, path);
  assert.equal((await ask("/movie/popular", keys, { "Sec-Fetch-Site": "cross-site" })).status, 403);
  assert.equal((await ask("/movie/popular")).status, 404); // no link in the CMS
  const page = await handle(new Request("https://blog.example/first"), { ...env, ...keys }, { waitUntil() {} }, cache);
  assert.ok(page.status === 200 && !(await page.text()).includes("secret-token"));
});

test("no posts yet; and the CMS does not answer", async () => {
  posts = [];
  assert.ok((await get("/")).text.includes("No posts here yet."));
  store.clear(); down = true;
  assert.equal((await get("/")).status, 503);
});

test("each language has all the words", () => {
  const names = Object.keys(blogWords.en).sort();
  assert.equal(Object.keys(blogWords).length, 15);
  for (const [code, words] of Object.entries(blogWords)) {
    assert.deepEqual(Object.keys(words).sort(), names, code);
    assert.ok(words.minutes.includes("{n}") && words.page.includes("{n}"), code);
  }
});

test("the exported page of the template selects the look", async () => {
  const shell = env.ASSETS.fetch;
  const looks = { 2: ["bk-front", "bk-topics", "bk-row"], 3: ["bk-plate bk-lead", "--n:0", `<span class="bk-no">15</span>`] };
  try {
    for (const [look, parts] of Object.entries(looks)) {
      store.clear();
      env.ASSETS.fetch = async () => new Response(SHELL.replace("<head>", `<head><meta name="blog-look" content="${look}"/>`));
      const home = (await get("/")).text;
      assert.equal(home.match(/<article /g).length, 13, look); // the same posts on a page in all the looks
      for (const part of parts) assert.ok(home.includes(part), `${look} ${part}`);
      assert.ok(home.includes("Cost: $&amp; and &lt;b&gt;$$&lt;/b&gt;") && !home.includes("<b>$$</b>"));
      assert.equal((await get("/?page=2")).text.match(/<article /g).length, 2, look);
      const post = (await get("/first")).text;
      assert.equal(post.match(/<h1/g).length, 1, look);
      assert.equal(post.match(/id="bk-ad"/g).length, 1, look);
      assert.ok(!post.split('id="bk-ad"')[1].includes('href="/first"'), look);
      for (const path of ["/category/lists", "/search?q=first", "/legal", "/_preview/good-token:1:2"]) assert.equal((await get(path)).status, 200, `${look} ${path}`);
      assert.ok(!(await get("/_preview/good-token:1:2")).text.split("bk-post-head")[1].split("</header>")[0].includes("bk-no"), look);
    }
    posts = [posts[0]]; store.clear();
    assert.equal((await get("/")).text.match(/<article /g).length, 1); // a blog with one post
  } finally { env.ASSETS.fetch = shell; }
});
