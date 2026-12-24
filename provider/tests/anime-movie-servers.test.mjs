import assert from "node:assert/strict";
import { test } from "node:test";
import { createAnimeFinder } from "../anime_finder/index.mjs";
import { animeInfo, movieServers } from "../anime_finder/movie-servers.mjs";

const page = () => new Response("<title>File 1 - MegaPlay</title>");
const stream = "https://cdn.example/a.m3u8";
let asked = [];
const engine = { async fetch(request) {
  const path = new URL(request.url).pathname;
  asked.push(path);
  return Response.json(path.startsWith("/episodes/")
    ? { providers: { mkissa: { episodes: { sub: [{ number: 1, id: "watch/mkissa/5/sub/1" }] } } } }
    : { streams: [{ url: stream, type: "hls", server: "HD" }] });
} };
const question = { kind: "anime", anilistId: 5, episode: 1, audio: "sub" };
const names = (answer) => answer.embeds.map((embed) => embed.server);

test("anime servers, then movie servers, then our own sources (asked only with direct)", async () => {
  asked = [];
  let lookups = 0;
  const finder = createAnimeFinder({
    engine, fetchPage: async () => page(), tmdbKey: "k",
    movieTitle: async () => { lookups++; return { kind: "tv", tmdbId: 99, episodes: 12 }; },
  });
  const quick = await finder.answer(question);
  assert.deepEqual(names(quick).slice(0, 3), ["AniSrc", "MegaPlay", "VidNest"]);
  assert.ok(names(quick).length > 3);
  assert.ok(quick.embeds.slice(3).every((embed) => embed.url.includes("99")));
  assert.ok(quick.embeds.every((embed) => embed.language === "")); // no server jumps before the anime servers
  assert.deepEqual(quick.streams, []);
  assert.deepEqual(asked, []);
  const direct = await finder.answer(question, { direct: true });
  assert.deepEqual(names(direct), names(quick));
  assert.equal(direct.streams[0].url, stream);
  assert.equal(lookups, 1); // remembered
});

test("no key, no sure title or an error: only the anime servers; an error is asked again", async () => {
  let calls = 0;
  const only = async (options) => names(await createAnimeFinder({ engine, fetchPage: async () => page(), ...options }).answer(question));
  const anime = ["AniSrc", "MegaPlay", "VidNest"];
  assert.deepEqual(await only({ movieTitle: async () => { throw new Error("not asked without a key"); } }), anime);
  assert.deepEqual(await only({ tmdbKey: "k", movieTitle: async () => null }), anime);
  const finder = createAnimeFinder({ engine, fetchPage: async () => page(), tmdbKey: "k", movieTitle: async () => { calls++; throw new Error("down"); } });
  assert.deepEqual(names(await finder.answer(question)), anime);
  await finder.answer(question);
  assert.equal(calls, 2);
});

test("only the episodes of season 1; a film only has episode 1", () => {
  assert.ok(movieServers({ kind: "tv", tmdbId: 9, episodes: 12 }, 12).length);
  assert.deepEqual(movieServers({ kind: "tv", tmdbId: 9, episodes: 12 }, 13), []);
  assert.ok(movieServers({ kind: "movie", tmdbId: 9 }, 1).length);
  assert.deepEqual(movieServers({ kind: "movie", tmdbId: 9 }, 2), []);
  assert.deepEqual(movieServers(null, 1), []);
});

test("the names, the year and the format from ani.zip", async () => {
  const map = { titles: { en: "A", "x-jat": "B", ja: "C" }, episodes: { 1: { airDate: "2021-01-13" } }, episodeCount: 12, mappings: { type: "TV" } };
  assert.deepEqual(await animeInfo(5, async () => Response.json(map)), { names: ["A", "B", "C"], year: 2021, format: "TV", episodes: 12 });
});
