// Tests of the unified provider (provider/server.mjs, embeds.mjs, anime.mjs): the embed registry, the movie/series/anime
// routes, the legacy movie finder and kitsune_replica gateway routes, cache and errors. No network outside 127.0.0.1:
// find is a fake and KITSUNE_URL is a fake upstream. Run in TEMPLATES: node --test kit-tests/*.test.mjs
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { afterEach, beforeEach, test } from "node:test";
import { checkSigned, sign, signPlaylist } from "../provider/anime.mjs";
import { buildEmbeds, EMBEDS } from "../provider/embeds.mjs";
import { createProvider } from "../provider/server.mjs";

const KEY = "provider-key";
const fakeMovieStreams = (question) => ({
  streams: [{
    url: `https://cdn.example/${question.kind}/${question.tmdbId}.m3u8`, type: "hls", server: "VixSrc", quality: "auto",
    language: "", subtitles: [], origin: "vixsrc.to", headers: { Referer: "https://vixsrc.to/", Origin: "https://vixsrc.to" },
  }],
  trace: [{ provider: "vixsrc", step: "source", status: "ok", ms: 12, note: "1 stream(s), 0 embed(s)", secret: "hidden" }],
});

test("embed registry: movie, series and anime URLs follow the live hosts; IMDb hosts wait for imdb", () => {
  assert.ok(EMBEDS.length >= 25);
  assert.equal(new Set(EMBEDS.map((host) => host.id)).size, EMBEDS.length);
  for (const host of EMBEDS) {
    assert.equal(typeof host.name, "string");
    assert.equal(typeof host.build, "function");
    assert.equal(typeof host.rank, "number");
  }
  const movie = buildEmbeds({ kind: "movie", tmdbId: 27205 });
  assert.ok(movie.length >= 20 && movie.length <= 30, `movie embeds: ${movie.length}`);
  assert.deepEqual(movie[0], { server: "Orion", url: "https://vidsrc.sh/embed/movie/27205?autoplay=1", language: "" });
  assert.ok(movie.every((embed) => embed.url.startsWith("https://")));
  assert.equal(new Set(movie.map((embed) => embed.url)).size, movie.length);
  assert.equal(movie.some((embed) => embed.server === "Primesrc" || embed.server === "Xpass"), false);

  const withImdb = buildEmbeds({ kind: "movie", tmdbId: 27205, imdbId: "tt1375666" });
  const byImdb = Object.fromEntries(withImdb.map((embed) => [embed.server, embed.url]));
  assert.equal(byImdb["Primesrc"], "https://primesrc.me/embed/movie?imdb=tt1375666");
  assert.equal(byImdb["Xpass"], "https://play.xpass.top/e/movie/tt1375666");

  const series = buildEmbeds({ kind: "tv", tmdbId: 1396, season: 1, episode: 2 });
  const tv = Object.fromEntries(series.map((embed) => [embed.server, embed.url]));
  assert.equal(tv["Orion"], "https://vidsrc.sh/embed/tv/1396/1/2?autoplay=1");
  assert.equal(tv["VixSrc"], "https://vixsrc.to/tv/1396/1/2");
  assert.equal(tv["Max"], "https://ythd.org/embed/1396/1-2");
  assert.equal(tv["Jade"], "https://superflixapi.lifestyle/serie/1396/1/2");
  assert.equal(tv["French"], "https://frembed.uno/embed/serie/1396?sa=1&epi=2");
  assert.equal(tv["Vidking"], "https://www.vidking.net/embed/tv/1396/1/2?autoplay=true&episodeSelector=true");

  assert.deepEqual(buildEmbeds({ kind: "anime", anilistId: 207191, episode: 3, audio: "dub" }), [
    { server: "AniSrc", url: "https://anisrc.ru/embed/anime/207191/3-dub?autoplay=1&autonext=0", language: "" },
  ]);
  assert.ok(buildEmbeds({ kind: "anime", anilistId: 207191, episode: 1, audio: "sub" })[0].url.endsWith("/1-sub?autoplay=1&autonext=0"));

  assert.deepEqual(buildEmbeds({ kind: "movie", tmdbId: 0 }), []);
  assert.deepEqual(buildEmbeds({ kind: "tv", tmdbId: 1396, season: 0, episode: 1 }), []);
  assert.equal(buildEmbeds({ kind: "movie", tmdbId: 550 }, { limit: 2 }).length, 2);
});

let upstream, server, base, asked, find;
const upstreamAsked = [];

beforeEach(async () => {
  asked = [];
  upstreamAsked.length = 0;
  find = async (question) => {
    asked.push(question);
    return fakeMovieStreams(question);
  };
  upstream = createServer((req, res) => {
    upstreamAsked.push(req.url);
    const json = (body, status = 200) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.url === "/api/episodes/207191") {
      return json({
        providers: {
          mkissa: {
            episodes: {
              sub: [{ number: 1, id: "watch/mkissa/207191/sub/mkissa-1" }],
              dub: [{ number: 1, id: "watch/mkissa/207191/dub/mkissa-1" }],
            },
          },
          reanime: {
            episodes: {
              sub: [{ number: 1, id: "watch/reanime/207191/sub/reanime-1" }],
              dub: [],
            },
          },
        },
      });
    }
    if (req.url === "/api/episodes/999") return json({ error: "down" }, 500);
    if (req.url === "/api/watch/mkissa/207191/sub/mkissa-1") {
      return json({
        streams: [
          { url: "https://cdn.example/anime/sub.m3u8", type: "hls", server: "HD-1", subtitles: [{ url: "https://cdn.example/sub-en.vtt", label: "English" }] },
          { url: "https://cdn.example/embed-player/1", type: "embed", server: "Player" },
        ],
        headers: { Referer: "https://kitsune.example/" },
        subtitles: [{ url: "https://cdn.example/top.vtt", label: "English" }],
        intro: { start: 5, end: 65 },
        outro: { start: 1300, end: 1380 },
      });
    }
    if (req.url === "/api/watch/mkissa/207191/dub/mkissa-1") {
      return json({ streams: [{ url: "https://cdn.example/anime/dub.m3u8", type: "hls", server: "HD-1", language: "English" }] });
    }
    if (req.url === "/api/watch/reanime/207191/sub/reanime-1") return json({ error: "no source" }, 502);
    if (req.url.startsWith("/api/proxy?url=https%3A%2F%2Fv.example%2Fmaster.m3u8")) {
      res.writeHead(200, { "content-type": "application/vnd.apple.mpegurl" });
      return res.end('#EXTM3U\r\n#EXT-X-MEDIA:TYPE=AUDIO,URI="/api/proxy?url=a.m3u8"\r\n/api/proxy?url=v.m3u8\r\n');
    }
    if (req.url.startsWith("/api/proxy?")) {
      res.writeHead(200, { "content-type": "video/mp2t" });
      return res.end("segment");
    }
    if (req.url === "/api/episodes/21") return json({ ok: true });
    return json({ error: "not found" }, 404);
  });
  await new Promise((resolve) => upstream.listen(0, "127.0.0.1", resolve));
  const handler = createProvider({
    find: (...args) => find(...args),
    kitsuneUrl: `http://127.0.0.1:${upstream.address().port}`,
    key: KEY,
    cacheSeconds: 60,
  });
  server = createServer((request, response) => { handler(request, response); });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterEach(async () => {
  await new Promise((resolve) => { server.closeAllConnections?.(); server.close(resolve); });
  await new Promise((resolve) => { upstream.closeAllConnections?.(); upstream.close(resolve); });
});

const get = (path, token = KEY, init = {}) => fetch(base + path, {
  ...init, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers ?? {}) },
});

test("/health is open; the other routes need the provider key", async () => {
  const health = await get("/health", null);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true });
  assert.equal((await get("/movie/550", null)).status, 403);
  assert.equal((await get("/movie/550", "wrong")).status, 403);
  assert.equal((await get("/anime/207191/1", "wrong")).status, 403);
  assert.equal((await get("/api/episodes/21", null)).status, 403);
  assert.equal(asked.length, 0);
  assert.equal(upstreamAsked.length, 0);
});

test("movie: embeds at once; ?direct=1 asks the extractors and keeps the answer", async () => {
  const quick = await (await get("/movie/550")).json();
  assert.equal(quick.status, "ok");
  assert.equal(quick.kind, "movie");
  assert.ok(quick.embeds.length >= 20);
  assert.deepEqual(quick.streams, []);
  assert.equal(asked.length, 0);
  assert.deepEqual(quick.trace, [{ provider: "embeds", step: "embed", status: "ok", ms: 0, note: `${quick.embeds.length} embed(s)` }]);

  const direct = await (await get("/movie/550?direct=1")).json();
  assert.deepEqual(asked, [{ kind: "movie", tmdbId: 550 }]);
  assert.deepEqual(direct.streams, fakeMovieStreams({ kind: "movie", tmdbId: 550 }).streams);
  assert.equal(direct.trace[0].provider, "embeds");
  assert.deepEqual(direct.trace[1], { provider: "vixsrc", step: "source", status: "ok", ms: 12, note: "1 stream(s), 0 embed(s)" });

  await get("/movie/550?direct=1");
  assert.equal(asked.length, 1); // remembered

  const imdb = await (await get("/movie/550?direct=1&imdb=tt0137523")).json();
  assert.deepEqual(asked[1], { kind: "movie", tmdbId: 550, imdbId: "tt0137523" });
  assert.ok(imdb.embeds.some((embed) => embed.server === "Primesrc" && embed.url === "https://primesrc.me/embed/movie?imdb=tt0137523"));
});

test("series: /series/{tmdbId}/{season}/{episode} (also /tv and /api prefix)", async () => {
  const answer = await (await get("/series/1396/2/5?direct=1")).json();
  assert.deepEqual(asked, [{ kind: "tv", tmdbId: 1396, season: 2, episode: 5 }]);
  assert.equal(answer.kind, "tv");
  assert.equal(answer.streams[0].url, "https://cdn.example/tv/1396.m3u8");
  assert.ok(answer.embeds.some((embed) => embed.url === "https://vidsrc.sh/embed/tv/1396/2/5?autoplay=1"));

  await get("/tv/1396/1/1?direct=1");
  await get("/api/series/1396/3/4?direct=1");
  assert.deepEqual(asked.slice(1), [
    { kind: "tv", tmdbId: 1396, season: 1, episode: 1 },
    { kind: "tv", tmdbId: 1396, season: 3, episode: 4 },
  ]);
});

test("legacy /watch routes extract by default; a throwing find is 500 there and embeds-only on the new routes", async () => {
  const legacy = await (await get("/watch/movie/550")).json();
  assert.equal(legacy.streams[0].url, "https://cdn.example/movie/550.m3u8");
  assert.equal(legacy.trace[1].provider, "vixsrc");
  assert.deepEqual(asked, [{ kind: "movie", tmdbId: 550 }]);

  const legacyTv = await (await get("/watch/tv/1396/2/5")).json();
  assert.equal(legacyTv.streams[0].url, "https://cdn.example/tv/1396.m3u8");
  assert.deepEqual(asked[1], { kind: "tv", tmdbId: 1396, season: 2, episode: 5 });

  find = async () => { throw new Error("all sources down"); };
  const failed = await get("/watch/movie/551");
  assert.equal(failed.status, 500);
  assert.equal((await failed.json()).error, "all sources down");

  const soft = await get("/movie/551?direct=1");
  assert.equal(soft.status, 200);
  const body = await soft.json();
  assert.ok(body.embeds.length >= 20);
  assert.deepEqual(body.streams, []);
  assert.deepEqual(body.trace[1], { provider: "direct", step: "source", status: "error", ms: 0, note: "all sources down" });
});

test("anime: embeds at once; ?direct=1 joins the kitsune providers, streams, embeds, intro and outro", async () => {
  const quick = await (await get("/anime/207191/1")).json();
  assert.equal(quick.kind, "anime");
  assert.equal(quick.cmsId, 207191);
  assert.equal(quick.audio, "sub");
  assert.deepEqual(quick.embeds, [{ server: "AniSrc", url: "https://anisrc.ru/embed/anime/207191/1-sub?autoplay=1&autonext=0", language: "" }]);
  assert.deepEqual(quick.streams, []);
  assert.equal(upstreamAsked.length, 0);

  const direct = await (await get("/anime/207191/1?direct=1")).json();
  assert.ok(upstreamAsked.includes("/api/episodes/207191"));
  assert.ok(upstreamAsked.includes("/api/watch/mkissa/207191/sub/mkissa-1"));
  assert.equal(direct.streams.length, 1);
  const stream = direct.streams[0];
  assert.equal(stream.url, "https://cdn.example/anime/sub.m3u8");
  assert.equal(stream.type, "hls");
  assert.equal(stream.server, "Mkissa · HD-1");
  assert.equal(stream.language, "sub");
  assert.equal(stream.origin, "mkissa");
  assert.deepEqual(stream.headers, { Referer: "https://kitsune.example/" });
  assert.deepEqual(stream.subtitles, [
    { url: "https://cdn.example/sub-en.vtt", language: "English", label: "English" },
    { url: "https://cdn.example/top.vtt", language: "English", label: "English" },
  ]);
  assert.deepEqual(direct.intro, { start: 5, end: 65 });
  assert.deepEqual(direct.outro, { start: 1300, end: 1380 });
  assert.deepEqual(direct.embeds, [
    { server: "AniSrc", url: "https://anisrc.ru/embed/anime/207191/1-sub?autoplay=1&autonext=0", language: "" },
    { url: "https://cdn.example/embed-player/1", server: "Mkissa · Player", language: "sub" },
  ]);
  const byProvider = Object.fromEntries(direct.trace.slice(1).map((entry) => [entry.provider, entry]));
  assert.equal(byProvider.mkissa.status, "ok");
  assert.equal(byProvider.mkissa.note, "1 stream(s)");
  assert.equal(byProvider.reanime.status, "error");
  assert.equal(byProvider.reanime.note, "502 /api/watch/reanime/207191/sub/reanime-1");

  const episodesAsked = upstreamAsked.filter((path) => path === "/api/episodes/207191").length;
  await get("/anime/207191/1?direct=1");
  assert.equal(upstreamAsked.filter((path) => path === "/api/episodes/207191").length, episodesAsked); // remembered

  const dub = await (await get("/api/anime/207191/1?direct=1&audio=dub")).json();
  assert.equal(dub.audio, "dub");
  assert.equal(dub.streams[0].url, "https://cdn.example/anime/dub.m3u8");
  assert.equal(dub.streams[0].language, "English");
  assert.equal(dub.embeds[0].url, "https://anisrc.ru/embed/anime/207191/1-dub?autoplay=1&autonext=0");

  const down = await get("/anime/999/1?direct=1");
  assert.equal(down.status, 200);
  const downBody = await down.json();
  assert.equal(downBody.embeds[0].url, "https://anisrc.ru/embed/anime/999/1-sub?autoplay=1&autonext=0");
  assert.deepEqual(downBody.streams, []);
  assert.equal(downBody.trace[1].status, "error");
});

test("legacy kitsune_replica gateway: /api passthrough with Bearer, signed /api/proxy playlists", async () => {
  const ok = await get("/api/episodes/21");
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true });
  assert.ok(upstreamAsked.includes("/api/episodes/21"));

  const now = () => Math.floor(Date.now() / 1000);
  const signed = (path, k = KEY) => `${path}&sig=${sign(k, path)}`;
  const exp = now() + 600;
  const master = signed(`/api/proxy?url=https%3A%2F%2Fv.example%2Fmaster.m3u8&referer=r&exp=${exp}`);
  const answer = await fetch(base + master);
  assert.equal(answer.status, 200);
  assert.equal(answer.headers.get("access-control-allow-origin"), "*");
  const lines = (await answer.text()).split("\n");
  assert.equal(lines[2], signed(`/api/proxy?url=v.m3u8&exp=${exp}`));
  assert.ok(upstreamAsked.includes("/api/proxy?url=https%3A%2F%2Fv.example%2Fmaster.m3u8&referer=r")); // no exp, no sig
  const piece = await fetch(base + lines[2]);
  assert.equal(await piece.text(), "segment");
  assert.equal((await fetch(`${base}/api/proxy?url=v.m3u8`)).status, 403);
  assert.equal((await fetch(base + signed(`/api/proxy?url=v.m3u8&exp=${now() - 5}`))).status, 403);

  const path = `/api/proxy?url=x&exp=${now() + 60}`;
  assert.deepEqual(checkSigned(KEY, signed(path), now()), { exp: now() + 60, upstreamPath: "/api/proxy?url=x" });
  assert.equal(checkSigned(KEY, signed(path).replace("url=x", "url=y"), now()), null);
  const out = signPlaylist(KEY, '#EXTM3U\n#EXT-X-MEDIA:URI="/api/proxy?url=a"\n/api/proxy?url=b\nhttps://cdn/x.ts', 99).split("\n");
  assert.equal(out[1], `#EXT-X-MEDIA:URI="${signed("/api/proxy?url=a&exp=99")}"`);
  assert.equal(out[2], signed("/api/proxy?url=b&exp=99"));
  assert.equal(out[3], "https://cdn/x.ts");
});

test("bad questions and unknown paths are refused", async () => {
  for (const path of ["/movie/0", "/movie/abc", "/series/1396/0/1", "/series/1396/1/x", "/movie/550?imdb=bad", "/anime/0/1", "/anime/207191/0", "/anime/abc/1"]) {
    assert.equal((await get(path)).status, 400, path);
  }
  assert.equal((await get("/person/550")).status, 404);
  assert.equal((await get("/movie/550", KEY, { method: "POST" })).status, 405);
  assert.equal(asked.length, 0);
  assert.equal(upstreamAsked.length, 0);
});
