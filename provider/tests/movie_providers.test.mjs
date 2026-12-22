// Tests of provider/movie_finder/providers.ts: sources → embed extractors → streams, and the signed links of the video proxy Worker.
// Run in TEMPLATES:  node --test provider/tests/*.test.mjs    (no network: the pages are fakes)
import assert from "node:assert/strict";
import { createCipheriv, createHmac, randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { beforeEach, test } from "node:test";

const root = new URL("../../", import.meta.url);
const ts = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root))("typescript");
const source = readFileSync(new URL("provider/movie_finder/providers.ts", root), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const file = join(mkdtempSync(join(tmpdir(), "kit-movies-")), "movie-providers.mjs");
writeFileSync(file, js.outputText);
const {
  movieStreams, cleanMovieStreams, decodeVidSrcFile, signMovieStreams, proxyQuery,
  MOVIE_SOURCES, MOVIE_EMBEDS, LEGACY_SOURCES, vidsrcSource, twoEmbedSource, vidsrcEmbed, genericEmbed,
  vixsrcSource, vidrockSource, vidprimeSource, VIDROCK_KEY, VIDPRIME_KEY, VIDSRC_BASE, VIXSRC_BASE,
} = await import(pathToFileURL(file).href);

const legacy = { sources: [vidsrcSource, twoEmbedSource], embeds: [vidsrcEmbed, genericEmbed] };

let asked = [];
let routes = {};
beforeEach(() => {
  asked = [];
  routes = {};
  globalThis.fetch = async (address, init) => {
    const url = String(address);
    asked.push({ url, headers: init?.headers ?? {} });
    const answer = routes[url];
    if (answer === undefined) return new Response("not found", { status: 404 });
    if (answer instanceof Error) throw answer;
    return new Response(typeof answer === "string" ? answer : answer.body, { status: answer.status ?? 200, headers: { "Content-Type": answer.type ?? "text/html" } });
  };
});
const json = (value) => ({ body: JSON.stringify(value), type: "application/json" });

// VidSrc encodes its HLS address in base64, with /@#@/…== pieces inside (the pattern of @movie-web/providers).
function vidsrcFile(target) {
  const b64 = Buffer.from(target).toString("base64");
  return `//${b64.slice(0, 12)}/@#@/x9Q==${b64.slice(12)}`;
}

// --- the sources that answer today (the shapes of x8rr/movies) -----------------------------------------------------------

test("vixsrc: API → embed page (token, expires, masterPlaylist) → signed HLS master playlist", async () => {
  const src = "/embed/170060?token=abc&expires=1797793744&lang=en";
  routes[`${VIXSRC_BASE}/api/movie/550`] = json({ src });
  routes[`${VIXSRC_BASE}${src}`] = {
    body: `<script>window.masterPlaylist = {\n 'token': '7a4138cab3d2501bac1fbc37f40cd6b0',\n 'expires': '1802977748',\n url: 'https:\\/\\/vixsrc.to\\/playlist\\/170060'\n};\nwindow.canPlayFHD = true;</script>`,
  };
  const answer = await movieStreams({ kind: "movie", tmdbId: 550 }, { sources: [vixsrcSource] });
  assert.equal(answer.streams.length, 1);
  const [stream] = answer.streams;
  assert.equal(stream.url, "https://vixsrc.to/playlist/170060?token=7a4138cab3d2501bac1fbc37f40cd6b0&expires=1802977748&h=1&lang=en");
  assert.deepEqual(
    { type: stream.type, server: stream.server, quality: stream.quality, referer: stream.headers.Referer, origin: stream.headers.Origin },
    { type: "hls", server: "VixSrc", quality: "1080p", referer: "https://vixsrc.to/", origin: "https://vixsrc.to" },
  );
  assert.equal(asked[0].headers.Referer, "https://vixsrc.to/movie/550");
  assert.deepEqual(answer.trace.map((t) => `${t.provider}:${t.step}:${t.status}`), ["vixsrc:source:ok"]);
});

test("vixsrc: a TV episode asks /api/tv/{tmdb}/{season}/{episode}; no embed → canPlayFHD false → no h=1, quality auto", async () => {
  routes[`${VIXSRC_BASE}/api/tv/1396/2/5`] = json({ src: "/embed/99?token=t" });
  routes[`${VIXSRC_BASE}/embed/99?token=t`] = { body: `masterPlaylist = { url: 'https://vixsrc.to/playlist/99' }; 'token': 'tk'; 'expires': '123';` };
  const answer = await movieStreams({ kind: "tv", tmdbId: 1396, season: 2, episode: 5 }, { sources: [vixsrcSource] });
  assert.equal(answer.streams[0].url, "https://vixsrc.to/playlist/99?token=tk&expires=123&lang=en");
  assert.equal(answer.streams[0].quality, "auto");
  assert.equal(asked[0].url, `${VIXSRC_BASE}/api/tv/1396/2/5`);
  assert.equal(asked[0].headers.Referer, `${VIXSRC_BASE}/tv/1396/2/5`);
});

function encryptVidRock(url, keyHex) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(keyHex, "hex"), iv);
  const encrypted = Buffer.concat([cipher.update(url, "utf8"), cipher.final(), cipher.getAuthTag()]);
  return Buffer.concat([iv, encrypted]).toString("base64url");
}

test("vidrock: AES-256-GCM entries are decrypted; an entry with another key is skipped, the others count", async () => {
  const target = "https://planetaryodyssey.xyz/movie/abc/bigtits.m3u8";
  routes["https://vidrock.net/api/movie/550"] = json({
    Nova: { url: encryptVidRock(target, VIDROCK_KEY), language: "English", type: "hls" },
    Elara: { url: encryptVidRock(target.replace("bigtits", "480"), VIDROCK_KEY), language: "French", type: "hls" },
    Broken: { url: "not-a-ciphertext", language: "German", type: "hls" },
  });
  const answer = await movieStreams({ kind: "movie", tmdbId: 550 }, { sources: [vidrockSource] });
  assert.deepEqual(answer.streams.map((s) => `${s.server} ${s.url}`), [
    `VidRock Nova ${target}`,
    "VidRock Elara (French) https://planetaryodyssey.xyz/movie/abc/480.m3u8",
  ]);
  assert.equal(answer.streams[0].headers.Referer, "https://vidrock.net/");
  assert.equal(asked[0].url, "https://vidrock.net/api/movie/550");
  assert.equal(asked[0].headers.Referer, "https://vidrock.net/movie/550");
});

test("vidrock: a TV episode asks /api/tv/{tmdb}/{season}/{episode}", async () => {
  routes["https://vidrock.net/api/tv/1396/2/5"] = json({ Nova: { url: encryptVidRock("https://cdn.example/e.m3u8", VIDROCK_KEY), language: "English", type: "hls" } });
  const answer = await movieStreams({ kind: "tv", tmdbId: 1396, season: 2, episode: 5 }, { sources: [vidrockSource] });
  assert.deepEqual(answer.streams.map((s) => s.url), ["https://cdn.example/e.m3u8"]);
  assert.equal(asked[0].url, "https://vidrock.net/api/tv/1396/2/5");
});

test("vidprime: the three servers are asked with x-player-key; a .mpd (DASH) answer is skipped", async () => {
  const page = "https://vidprime.top/movie/550";
  const api = (key) => `https://vidprime.top/api/vidora/v1/movie/550?source=${key}`;
  routes[api("x9pv")] = json({ result: true, sources: [{ url: "https://cdn.example/helix/index.m3u8" }] });
  routes[api("w7dn")] = json({ result: true, sources: [{ url: "https://cdn.example/orion/manifest.mpd" }] });
  routes[api("vjej")] = json({ result: false });
  const answer = await movieStreams({ kind: "movie", tmdbId: 550 }, { sources: [vidprimeSource] });
  assert.deepEqual(answer.streams.map((s) => `${s.server} ${s.type} ${s.url}`), ["VidPrime Helix hls https://cdn.example/helix/index.m3u8"]);
  assert.equal(answer.streams[0].headers.Referer, "https://vidprime.top/");
  assert.equal(asked.length, 3);
  assert.ok(asked.every((call) => call.headers["x-player-key"] === VIDPRIME_KEY && call.headers.Referer === page));
});

test("vidprime: a TV episode asks /api/vidora/v1/tv/{tmdb}/{season}/{episode}", async () => {
  routes["https://vidprime.top/api/vidora/v1/tv/1396/2/5?source=x9pv"] = json({ result: true, sources: [{ url: "https://cdn.example/ep.mp4" }] });
  const answer = await movieStreams({ kind: "tv", tmdbId: 1396, season: 2, episode: 5 }, { sources: [vidprimeSource] });
  assert.equal(answer.streams[0].type, "mp4");
});

test("a source that never answers is cut by providerTimeoutMs; the fast one still answers", async () => {
  const slow = { id: "slow", name: "Slow", rank: 50, kinds: ["movie"], scrape: () => new Promise(() => {}) };
  const fast = { id: "fast", name: "Fast", rank: 10, kinds: ["movie"], scrape: async () => ({ streams: [{ url: "https://cdn.example/f.m3u8", type: "hls", server: "", quality: "auto", language: "", subtitles: [], origin: "fast", headers: {} }] }) };
  const started = Date.now();
  const answer = await movieStreams({ kind: "movie", tmdbId: 1 }, { sources: [slow, fast], providerTimeoutMs: 40 });
  assert.ok(Date.now() - started < 2000);
  assert.deepEqual(answer.streams.map((s) => `${s.server} ${s.url}`), ["Fast https://cdn.example/f.m3u8"]);
  assert.deepEqual(answer.trace.map((t) => `${t.provider}:${t.status}:${t.note || ""}`), ["slow:error:timeout", "fast:ok:1 stream(s), 0 embed(s)"]);
});

// --- legacy source + embed extractor patterns (their pages changed; kept as the reference for porting) -----------------------

test("vidsrc embed: file:\"//base64\" (with /@#@/…== noise) → HLS stream with the Referer of the CDN", async () => {
  const target = "https://cdn.vidsrc.stream/movie/550/master.m3u8";
  routes[`${VIDSRC_BASE}/embed/movie/550`] = { body: `<html><script>window.x = { file:"${vidsrcFile(target)}" };</script></html>` };
  const answer = await movieStreams({ kind: "movie", tmdbId: 550 }, legacy);
  assert.equal(answer.streams.length, 1);
  const [stream] = answer.streams;
  assert.deepEqual(
    { url: stream.url, type: stream.type, server: stream.server, referer: stream.headers.Referer, origin: stream.headers.Origin },
    { url: target, type: "hls", server: "VidSrc", referer: "https://vidsrc.stream/", origin: "https://vidsrc.stream" },
  );
  assert.equal(asked[0].url, `${VIDSRC_BASE}/embed/movie/550`);
  assert.equal(asked[0].headers.Referer, `${VIDSRC_BASE}/embed/movie/550`);
  // every source is asked; 2embed had no page here
  assert.deepEqual(answer.trace.filter((t) => t.provider === "vidsrc").map((t) => `${t.provider}:${t.step}:${t.status}`), ["vidsrc:source:ok", "vidsrc:embed:ok"]);
  assert.equal(answer.trace.find((t) => t.provider === "2embed" && t.step === "embed").status, "error");
});

test("vidsrc: a TV episode uses the IMDb ID and the season and episode in the embed address", async () => {
  const target = "https://cdn.vidsrc.stream/tv/tt0903747/2/5/master.m3u8";
  routes[`${VIDSRC_BASE}/embed/tv/tt0903747/2/5`] = { body: `<script>file:"${vidsrcFile(target)}"</script>` };
  const answer = await movieStreams({ kind: "tv", tmdbId: 1396, imdbId: "tt0903747", season: 2, episode: 5 }, legacy);
  assert.deepEqual(answer.streams.map((s) => s.url), [target]);
  assert.equal(asked.find((call) => call.url.startsWith(VIDSRC_BASE)).url, `${VIDSRC_BASE}/embed/tv/tt0903747/2/5`);
});

test("vidsrc: the noise pieces are removed before the base64 is decoded; a plain address is kept", () => {
  assert.equal(decodeVidSrcFile(vidsrcFile("https://cdn.example/a.m3u8")), "https://cdn.example/a.m3u8");
  assert.equal(decodeVidSrcFile("//https://cdn.example/b.m3u8"), "https://cdn.example/b.m3u8");
  assert.equal(decodeVidSrcFile(`//${Buffer.from("https://cdn.example/c.mp4").toString("base64")}`), "https://cdn.example/c.mp4");
});

test("2embed: embed page with the HLS address in JSON (escaped slashes); vidsrc failing gives nothing and the trace says so", async () => {
  routes["https://www.2embed.cc/embed/550"] = {
    body: `<script>var player = {"source":"https:\\/\\/cdn.example\\/2embed\\/550\\/index.m3u8?token=abc"};</script>`,
  };
  const answer = await movieStreams({ kind: "movie", tmdbId: 550 }, legacy);
  assert.equal(answer.streams.length, 1);
  const [stream] = answer.streams;
  assert.deepEqual(
    { url: stream.url, type: stream.type, server: stream.server, referer: stream.headers.Referer },
    { url: "https://cdn.example/2embed/550/index.m3u8?token=abc", type: "hls", server: "2Embed", referer: "https://www.2embed.cc/" },
  );
  const failed = answer.trace.find((t) => t.provider === "vidsrc" && t.step === "embed");
  assert.equal(failed.status, "error");
  assert.match(failed.note, /HTTP 404/);
});

test("2embed: MP4 stream; a page with no address and no other source → no streams", async () => {
  routes["https://www.2embed.cc/embed/777"] = { body: `<video><source src="https://cdn.example/old.mp4"></video>` };
  assert.equal((await movieStreams({ kind: "movie", tmdbId: 777 }, legacy)).streams[0].type, "mp4");
  const empty = await movieStreams({ kind: "movie", tmdbId: 778 }, legacy);
  assert.deepEqual(empty.streams, []);
  assert.ok(empty.trace.some((t) => t.provider === "vidsrc" && t.status === "error"));
  assert.ok(empty.trace.some((t) => t.provider === "2embed" && t.status === "error"));
});

// --- own sources, cleaning, signed links -----------------------------------------------------------------------------------

test("own sources: direct streams need no embed page; an embed matched by its host", async () => {
  const direct = {
    id: "mine", name: "My Server", rank: 10, kinds: ["movie"],
    async scrape() {
      return { streams: [{ url: "https://cdn.example/direct.m3u8", type: "hls", server: "", quality: "1080p", language: "en", subtitles: [], origin: "mine", headers: {} }] };
    },
  };
  const answer = await movieStreams({ kind: "movie", tmdbId: 1 }, { sources: [direct], embeds: [] });
  assert.equal(answer.streams[0].server, "My Server");
  assert.equal(asked.length, 0);
  const embed = {
    id: "host", name: "Host Embed", rank: 10, kinds: ["movie"],
    async scrape() { return { embeds: [{ url: "https://player.example/e/1" }] }; },
  };
  const own = {
    id: "player", name: "Player", rank: 50, hosts: ["player.example"],
    async scrape(url) { return [{ url: "https://cdn.example/from-embed.m3u8", type: "hls", server: "Player", quality: "auto", language: "", subtitles: [], origin: "player.example", headers: { Referer: `${url}/` } }]; },
  };
  const second = await movieStreams({ kind: "movie", tmdbId: 1 }, { sources: [embed], embeds: [own] });
  assert.equal(second.streams[0].url, "https://cdn.example/from-embed.m3u8");
  assert.equal(second.streams[0].headers.Referer, "https://player.example/e/1/");
});

test("cleanMovieStreams: HTTPS only, one entry for each address (subtitles merged), same server names numbered", () => {
  const stream = (url, server, subtitles = []) => ({ url, type: "hls", server, quality: "auto", language: "", subtitles, origin: "x", headers: {} });
  const cleaned = cleanMovieStreams([
    stream("https://cdn.example/a.m3u8", "Srv", [{ url: "https://cdn.example/en.vtt", language: "English" }]),
    stream("http://insecure.example/b.m3u8", "Srv"),
    { ...stream("https://cdn.example/a.m3u8", "Srv"), subtitles: [{ url: "https://cdn.example/fr.vtt", language: "French" }] },
    stream("https://cdn.example/c.m3u8", "Srv"),
    null,
  ]);
  assert.deepEqual(cleaned.map((s) => s.server), ["Srv", "Srv 2"]);
  assert.deepEqual(cleaned[0].subtitles.map((s) => s.language), ["English", "French"]);
});

test("the signed links of the video proxy Worker: /proxy?url=…&referer=…&headers=…&exp=…&sig=", async () => {
  const key = "proxy-secret";
  const sign = (text) => createHmac("sha256", key).update(text).digest("base64url");
  const stream = {
    url: "https://cdn.example/master.m3u8", type: "hls", server: "VidSrc", quality: "auto", language: "",
    origin: "vidsrc.me", headers: { Referer: "https://vidsrc.stream/", Origin: "https://vidsrc.stream" },
    subtitles: [{ url: "https://cdn.example/en.vtt", language: "English" }],
  };
  const [signed] = await signMovieStreams([stream], { origin: "https://proxy.example/", sign, seconds: 3600 });
  const url = new URL(signed.url);
  assert.equal(url.origin + url.pathname, "https://proxy.example/proxy");
  assert.equal(url.searchParams.get("url"), stream.url);
  assert.equal(url.searchParams.get("referer"), "https://vidsrc.stream/");
  assert.deepEqual(JSON.parse(url.searchParams.get("headers")), { Origin: "https://vidsrc.stream" });
  assert.ok(Number(url.searchParams.get("exp")) > Date.now() / 1000 + 3000);
  // the Worker checks the signature of everything before "&sig="
  const raw = url.pathname + url.search;
  const at = raw.lastIndexOf("&sig=");
  assert.equal(raw.slice(at + 5), sign(raw.slice(0, at)));
  const subtitle = new URL(signed.subtitles[0].url);
  assert.equal(subtitle.pathname, "/proxy");
  assert.equal(subtitle.searchParams.get("url"), "https://cdn.example/en.vtt");
  // no Referer header: the origin of the stream is the Referer
  const params = proxyQuery({ ...stream, headers: {} }, 123);
  assert.equal(params.get("referer"), "vidsrc.me");
  assert.equal(params.get("headers"), null);
});

test("the default registry has the three working sources, and a bad question is refused", async () => {
  assert.deepEqual(MOVIE_SOURCES.map((s) => s.id), ["vixsrc", "vidrock", "vidprime"]);
  assert.deepEqual(LEGACY_SOURCES.map((s) => s.id), ["vidsrc", "2embed"]);
  assert.ok(MOVIE_EMBEDS.some((e) => e.id === "vidsrc") && MOVIE_EMBEDS.some((e) => e.hosts.includes("*")));
  await assert.rejects(movieStreams({ kind: "movie", tmdbId: 0 }), /tmdbId/);
  await assert.rejects(movieStreams({ kind: "tv", tmdbId: 5, episode: 0 }), /episode/);
  await assert.rejects(movieStreams({ kind: "anime", tmdbId: 5 }), /kind/);
});
