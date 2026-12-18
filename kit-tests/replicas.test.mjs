// Tests of kit/replicas.ts: each format asks like the real client of its aggregator.
// Run in TEMPLATES:  node --test kit-tests/
// The answers are the samples of CMS/docs/research/AGGREGATOR_CONTRACTS.md.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { beforeEach, test } from "node:test";

process.env.REPLICA_LOG = "off"; // no server log in the tests
const root = new URL("..", import.meta.url);
const require = createRequire(new URL("ANIME/TEMPLATE_1/package.json", root));
const ts = require("typescript"); // installed with the template
const source = readFileSync(new URL("kit/replicas.ts", root), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const file = join(mkdtempSync(join(tmpdir(), "kit-")), "replicas.mjs");
writeFileSync(file, js.outputText);
const { replicaEpisode, cleanStreams, READABLE_FORMATS } = await import(pathToFileURL(file).href);

let asked = [];
let routes = {};
beforeEach(() => {
  asked = [];
  routes = {};
  globalThis.fetch = async (address) => {
    const url = String(address);
    asked.push(url);
    const answer = routes[url];
    if (answer === undefined) return new Response("{}", { status: 404 });
    if (answer instanceof Error) throw answer;
    return new Response(JSON.stringify(answer), { status: 200, headers: { "Content-Type": "application/json" } });
  };
});

const urls = (answer) => cleanStreams(answer.streams).map((s) => s.url);

test("anify: the episode list gives the real providerId and watchId", async () => {
  const base = "https://anify.example";
  routes[`${base}/episodes/20`] = [
    { providerId: "zoro", episodes: [{ id: "naruto-677?ep=12345", number: 1, hasDub: true }] },
    { providerId: "gogoanime", episodes: [{ id: "naruto-episode-2", number: 2 }] }, // no episode 1
  ];
  routes[`${base}/sources?id=20&episodeNumber=1&providerId=zoro&watchId=naruto-677%3Fep%3D12345&subType=sub`] = {
    sources: [{ url: "https://v.example/zoro/master.m3u8", quality: "auto" }],
    subtitles: [{ url: "https://v.example/en.vtt", lang: "English", label: "English" }],
    audio: [], intro: { start: 30, end: 120 }, outro: { start: 1300, end: 1390 }, headers: { Referer: "https://r.example/" },
  };
  const answer = await replicaEpisode({ anilistId: 20, episode: 1 }, [{ name: "Anify", format: "anify", url: `${base}/` }]);
  assert.deepEqual(urls(answer), ["https://v.example/zoro/master.m3u8"]);
  const [s] = cleanStreams(answer.streams);
  assert.equal(s.type, "hls");
  assert.equal(s.server, "Anify zoro");
  assert.deepEqual(s.subtitles, [{ url: "https://v.example/en.vtt", language: "English", label: "English" }]);
  assert.deepEqual(s.headers, { Referer: "https://r.example/" });
  assert.deepEqual(answer.intro, { start: 30, end: 120 });
  assert.ok(!asked.some((u) => u.includes("providerId=cms")), "never the fake provider cms");
});

test("consumet: episodes, then watch with the real episode ID; dub asks the dub list", async () => {
  const base = "https://consumet.example";
  routes[`${base}/meta/anilist/episodes/20?dub=true`] = [{ id: "naruto-dub-episode-1", number: 1, title: "Enter" }];
  routes[`${base}/meta/anilist/watch/naruto-dub-episode-1`] = {
    headers: { Referer: "https://c.example/" },
    sources: [{ url: "https://v.example/c/1080.m3u8", quality: "1080p", isM3U8: true }],
    subtitles: [{ url: "https://v.example/c/en.vtt", lang: "English" }],
  };
  const answer = await replicaEpisode({ anilistId: 20, episode: 1, audio: "dub" }, [{ name: "C", format: "consumet", url: base }]);
  const [s] = cleanStreams(answer.streams);
  assert.equal(s.url, "https://v.example/c/1080.m3u8");
  assert.equal(s.audio, "dub");
  assert.equal(s.quality, "1080p");
});

test("aniwatch: search the title, confirm the AniList ID, then episodes, servers and sources", async () => {
  const base = "https://aniwatch.example";
  routes[`${base}/api/v2/hianime/search?q=Naruto`] = { success: true, data: { animes: [{ id: "naruto-shippuden-355" }, { id: "naruto-677" }] } };
  routes[`${base}/api/v2/hianime/anime/naruto-shippuden-355`] = { data: { anime: { info: { id: "naruto-shippuden-355", anilistId: 1735 } } } };
  routes[`${base}/api/v2/hianime/anime/naruto-677`] = { data: { anime: { info: { id: "naruto-677", anilistId: 20 } } } };
  routes[`${base}/api/v2/hianime/anime/naruto-677/episodes`] = { data: { totalEpisodes: 220, episodes: [{ number: 1, episodeId: "naruto-677?ep=12345" }] } };
  routes[`${base}/api/v2/hianime/episode/servers?animeEpisodeId=naruto-677%3Fep%3D12345`] = {
    data: { episodeId: "naruto-677?ep=12345", episodeNo: 1, sub: [{ serverId: 4, serverName: "hd-1" }, { serverId: 1, serverName: "hd-2" }], dub: [] },
  };
  routes[`${base}/api/v2/hianime/episode/sources?animeEpisodeId=naruto-677%3Fep%3D12345&server=hd-1&category=sub`] = {
    success: true,
    data: {
      headers: { Referer: "https://h.example/" },
      tracks: [{ file: "https://v.example/h/en.vtt", label: "English", kind: "captions" }, { file: "https://v.example/h/thumbs.vtt", kind: "thumbnails" }],
      intro: { start: 0, end: 0 }, outro: { start: 1300, end: 1380 },
      sources: [{ url: "https://v.example/h/1.m3u8", type: "hls" }],
    },
  };
  routes[`${base}/api/v2/hianime/episode/sources?animeEpisodeId=naruto-677%3Fep%3D12345&server=hd-2&category=sub`] = new Error("down");
  const answer = await replicaEpisode(
    { anilistId: 20, episode: 1, titles: async () => ["Naruto"] }, [{ name: "HiAnime", format: "aniwatch", url: base }],
  );
  const clean = cleanStreams(answer.streams);
  assert.deepEqual(clean.map((s) => [s.url, s.server]), [["https://v.example/h/1.m3u8", "HiAnime hd-1"]]);
  assert.deepEqual(clean[0].subtitles.map((t) => t.url), ["https://v.example/h/en.vtt"]); // no thumbnails track
  assert.equal(answer.intro, null); // 0-0 is not a time
  assert.deepEqual(answer.outro, { start: 1300, end: 1380 });
  // The second answer for the same title: the ID mapping is kept, no new search.
  asked = [];
  await replicaEpisode({ anilistId: 20, episode: 1, titles: async () => ["Naruto"] }, [{ name: "HiAnime", format: "aniwatch", url: base }]);
  assert.ok(!asked.some((u) => u.includes("/search")));
});

test("anivexa: provider keys at the top level, then GET /{episode ID}", async () => {
  const base = "https://anivexa.example";
  routes[`${base}/episodes/20`] = {
    page: 1, type: "all", mappings: { aniId: 20 },
    anizone: { meta: { id: "naruto" }, episodes: { sub: [{ id: "watch/anizone/20/sub/anizone-1", number: 1 }], dub: [] } },
    anikoto: { error: "not found", stack: "" },
  };
  routes[`${base}/watch/anizone/20/sub/anizone-1`] = {
    anilistId: 20, episode: 1, audio: "sub", headers: { Referer: "https://z.example/" },
    subtitles: [{ url: "https://v.example/z/en.vtt", label: "English", srclang: "en" }],
    streams: [
      { url: "https://v.example/z/2.m3u8", type: "hls", server: "Backup", priority: 2 },
      { url: "https://v.example/z/1.m3u8", type: "hls", server: "Main", priority: 1, referer: "https://zz.example/" },
      { url: "https://v.example/z/x.mpd", type: "dash", priority: 0 },
      { url: "https://v.example/z/off.m3u8", type: "hls", isActive: false },
    ],
  };
  const answer = await replicaEpisode({ anilistId: 20, episode: 1 }, [{ name: "AnimeLek", format: "anivexa", url: base }]);
  const clean = cleanStreams(answer.streams);
  assert.deepEqual(clean.map((s) => s.url), ["https://v.example/z/1.m3u8", "https://v.example/z/2.m3u8"]);
  assert.equal(clean[0].headers.Referer, "https://zz.example/");
  assert.equal(clean[1].headers.Referer, "https://z.example/");
  assert.ok(!asked.some((u) => u.includes("/cms")));
});

test("kitsune and miruro: providers under 'providers'; dub uses the dub list", async () => {
  const base = "https://kitsune.example";
  routes[`${base}/episodes/20`] = {
    mappings: { anilistId: 20 },
    providers: { kiwi: { episodes: { sub: [], dub: [{ id: "watch/kiwi/20/dub/animepahe-1", number: 1 }] } } },
  };
  routes[`${base}/watch/kiwi/20/dub/animepahe-1`] = { streams: [{ url: "https://v.example/k/1.mp4", type: "mp4" }] };
  for (const format of ["kitsune", "miruro"]) {
    const answer = await replicaEpisode({ anilistId: 20, episode: 1, audio: "dub" }, [{ name: format, format, url: base }]);
    assert.deepEqual(cleanStreams(answer.streams).map((s) => [s.url, s.type, s.audio]), [["https://v.example/k/1.mp4", "mp4", "dub"]]);
  }
});

test("kuhi: one extract call, the server chooses the provider", async () => {
  const base = "https://kuhi.example";
  routes[`${base}/anime/extract/20?e=1&type=sub`] = {
    anilistId: 20, episode: 1, type: "sub", provider: "anizone",
    streams: [{ type: "hls", url: "https://v.example/u/1.m3u8", server: "Z", intro: { start: 5, end: 85 } }],
  };
  const answer = await replicaEpisode({ anilistId: 20, episode: 1 }, [{ name: "Kuhi", format: "kuhi", url: base }]);
  assert.deepEqual(urls(answer), ["https://v.example/u/1.m3u8"]);
  assert.deepEqual(answer.intro, { start: 5, end: 85 });
});

test("a replica that fails gives nothing; the others still answer; unknown formats are skipped", async () => {
  routes["https://down.example/episodes/20"] = new Error("down");
  routes["https://ok.example/anime/extract/20?e=1&type=sub"] = { streams: [{ type: "hls", url: "https://v.example/ok.m3u8" }] };
  const answer = await replicaEpisode({ anilistId: 20, episode: 1 }, [
    { name: "Down", format: "anivexa", url: "https://down.example" },
    { name: "Ok", format: "kuhi", url: "https://ok.example" },
    { name: "New", format: "tmdb", url: "https://tmdb.example" },
  ]);
  assert.deepEqual(urls(answer), ["https://v.example/ok.m3u8"]);
  assert.deepEqual(READABLE_FORMATS.sort(), ["anify", "anivexa", "aniwatch", "consumet", "kitsune", "kuhi", "miruro"]);
});

test("clean list: https only and one option for each address", () => {
  const s = (url, server, subtitles = []) => ({ url, type: "hls", quality: "", server, language: "", audio: "sub", subtitles, origin: server, headers: {} });
  const clean = cleanStreams([
    s("http://plain.example/a.m3u8", "A"),
    s("https://v.example/a.m3u8", "A", [{ url: "https://v.example/en.vtt", language: "en", label: "en" }]),
    s("https://v.example/a.m3u8/", "B", [{ url: "https://v.example/fr.vtt", language: "fr", label: "fr" }]),
    s("https://v.example/b.m3u8", "A"),
  ]);
  assert.deepEqual(clean.map((c) => [c.url, c.server, c.subtitles.length]), [["https://v.example/a.m3u8", "A", 2], ["https://v.example/b.m3u8", "A 2", 0]]);
});

test("trace: each call and note, without the address of the server", async () => {
  const base = "https://secret-server.example";
  routes[`${base}/episodes/21`] = [{ providerId: "zoro", episodes: [{ id: "x", number: 2 }] }]; // no episode 1
  routes["https://bad.example/episodes/21"] = new Error("connect ECONNREFUSED");
  const answer = await replicaEpisode({ anilistId: 21, episode: 1 }, [
    { name: "Anify", format: "anify", url: base },
    { name: "Bad", format: "anivexa", url: "https://bad.example" },
    { name: "New", format: "tmdb", url: "https://tmdb.example" },
  ]);
  const lines = answer.trace.map((t) => `${t.replica}|${t.path ?? ""}|${t.status ?? ""}|${t.note ?? ""}`);
  assert.ok(lines.includes("Anify|/episodes/21|200|"));
  assert.ok(lines.includes("Anify|||no provider has episode 1 in /episodes/21"));
  assert.ok(lines.includes("Anify|||result: 0 stream(s)"));
  assert.ok(lines.includes("Bad|/episodes/21|error|connect ECONNREFUSED"));
  assert.ok(lines.some((l) => l.startsWith("Bad|||failed:")));
  assert.ok(lines.includes('New|||this kit cannot read the format "tmdb"'));
  assert.ok(!JSON.stringify(answer.trace).includes("secret-server"), "the browser never sees the address");
  const empty = await replicaEpisode({ anilistId: 21, episode: 1 }, []);
  assert.match(empty.trace[0].note, /CMS_REPLICAS is empty/);
});
