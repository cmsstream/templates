// Tests of MOVIES-TV/finder/server.mjs: the movie finder (Bearer key, movie/tv questions, cache, errors). No network
// outside 127.0.0.1, no providers: the find function is a fake. Run in TEMPLATES: node --test kit-tests/*.test.mjs
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { afterEach, beforeEach, test } from "node:test";
import { createFinder } from "../MOVIES-TV/finder/server.mjs";

const KEY = "finder-key";
let server, base, asked, find;

beforeEach(async () => {
  asked = [];
  find = async (question) => {
    asked.push(question);
    return {
      streams: [{
        url: `https://cdn.example/${question.kind}/${question.tmdbId}.m3u8`, type: "hls", server: "VixSrc", quality: "auto",
        language: "", subtitles: [], origin: "vixsrc.to", headers: { Referer: "https://vixsrc.to/", Origin: "https://vixsrc.to" },
      }],
      trace: [{ provider: "vixsrc", step: "source", status: "ok", ms: 12, note: "1 stream(s), 0 embed(s)", secret: "hidden" }],
    };
  };
  const handler = createFinder({ find: (...args) => find(...args), key: KEY, cacheSeconds: 60 });
  server = createServer((request, response) => { handler(request, response); });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterEach(() => new Promise((resolve) => server.close(resolve)));

const get = (path, token = KEY, init = {}) => fetch(base + path, { ...init, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers ?? {}) } });

test("/health is open; the watch routes need the key of the CMS API link", async () => {
  const health = await get("/health", null);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true });
  assert.equal((await get("/watch/movie/550", null)).status, 403);
  assert.equal((await get("/watch/movie/550", "wrong")).status, 403);
  assert.equal(asked.length, 0);
});

test("movie: /watch/movie/{tmdbId}?imdb=… asks the sources and returns their streams (trace without extra fields)", async () => {
  const answer = await get("/watch/movie/550?imdb=tt0137523");
  assert.equal(answer.status, 200);
  const body = await answer.json();
  assert.equal(body.status, "ok");
  assert.deepEqual(asked, [{ kind: "movie", tmdbId: 550, imdbId: "tt0137523" }]);
  assert.deepEqual(body.streams, [{
    url: "https://cdn.example/movie/550.m3u8", type: "hls", server: "VixSrc", quality: "auto", language: "", subtitles: [],
    origin: "vixsrc.to", headers: { Referer: "https://vixsrc.to/", Origin: "https://vixsrc.to" },
  }]);
  assert.deepEqual(body.trace, [{ provider: "vixsrc", step: "source", status: "ok", ms: 12, note: "1 stream(s), 0 embed(s)" }]);
});

test("tv: /watch/tv/{tmdbId}/{season}/{episode} → { kind: tv, tmdbId, season, episode }", async () => {
  const body = await (await get("/watch/tv/1396/2/5")).json();
  assert.deepEqual(asked, [{ kind: "tv", tmdbId: 1396, season: 2, episode: 5 }]);
  assert.equal(body.streams[0].url, "https://cdn.example/tv/1396.m3u8");
});

test("the answer is kept in memory (CACHE_SECONDS): the same question is not asked twice", async () => {
  await get("/watch/movie/550");
  await get("/watch/movie/550");
  assert.equal(asked.length, 1);
  await get("/watch/movie/551");
  assert.equal(asked.length, 2);
});

test("bad questions and other paths are refused", async () => {
  for (const path of ["/watch/movie/0", "/watch/movie/abc", "/watch/tv/1396/0/1", "/watch/tv/1396/1/x", "/watch/movie/550?imdb=bad"]) {
    assert.equal((await get(path)).status, 400, path);
  }
  assert.equal((await get("/watch/person/550")).status, 404);
  assert.equal((await get("/watch/movie/550", KEY, { method: "POST" })).status, 405);
  assert.equal(asked.length, 0);
});

test("a find that throws answers 500 with the error and no streams", async () => {
  find = async () => { throw new Error("all sources down"); };
  const answer = await get("/watch/movie/550");
  assert.equal(answer.status, 500);
  assert.deepEqual(await answer.json(), { status: "error", error: "all sources down", streams: [], trace: [] });
});
