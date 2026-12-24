// Tests of the provider server: the embed registry, the movie/series routes, the anime routes with a fake anime
// sources engine, the in-process anime sources (loaded offline), cache and errors. No network outside 127.0.0.1:
// find is a fake and the anime sources engine is a fake. Run in TEMPLATES: node --test provider/tests/*.test.mjs
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { afterEach, beforeEach, test } from "node:test";
import animeSources from "../anime_finder/sources/index.js";
import { buildEmbeds, EMBEDS } from "../movie_finder/embeds.mjs";
import { createProvider } from "../server.mjs";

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
  assert.ok(movie.length >= 35 && movie.length <= 50, `movie embeds: ${movie.length}`);
  assert.deepEqual(movie[0], { server: "Orion", url: "https://vidsrc.sh/embed/movie/27205?autoplay=1", language: "", country: "US" });
  assert.ok(movie.every((embed) => embed.url.startsWith("https://")));
  assert.ok(movie.every((embed) => /^[A-Z]{2}$/.test(embed.country)), "every embed has a country flag");
  assert.equal(new Set(movie.map((embed) => embed.url)).size, movie.length);
  assert.equal(movie.some((embed) => embed.server === "Primesrc" || embed.server === "Xpass"), false);
  // language variants: the site's language picks its own server first (French = frembed, the best ranked French server)
  assert.equal(movie.find((embed) => embed.language === "fr").server, "French");
  assert.deepEqual(movie.find((embed) => embed.server === "Nxsha · French"), {
    server: "Nxsha · French", url: "https://nxsha.space/embed/movie/27205?lang=fr&autoplay=true&sub=fr", language: "fr", country: "FR",
  });
  assert.equal(movie.find((embed) => embed.language === "ar").country, "SA");
  assert.equal(movie.find((embed) => embed.language === "de").country, "DE");
  assert.equal(movie.find((embed) => embed.language === "es").country, "ES");
  assert.equal(movie.find((embed) => embed.server === "VixSrc · Italy").url, "https://vixsrc.to/movie/27205?lang=it");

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
  assert.equal(series.find((embed) => embed.language === "fr").server, "French");
  assert.equal(series.find((embed) => embed.server === "Nxsha · French").url, "https://nxsha.space/embed/tv/1396/1/2?lang=fr&autoplay=true&sub=fr");

  assert.deepEqual(buildEmbeds({ kind: "movie", tmdbId: 0 }), []);
  assert.deepEqual(buildEmbeds({ kind: "tv", tmdbId: 1396, season: 0, episode: 1 }), []);
  assert.equal(buildEmbeds({ kind: "movie", tmdbId: 550 }, { limit: 2 }).length, 2);
});

test("the in-process anime sources load offline and list their routes", async () => {
  const answer = await animeSources.fetch(new Request("http://anime.local/"), {});
  assert.equal(answer.status, 200);
  const body = await answer.json();
  assert.ok(body.providers.includes("mkissa"));
  assert.ok(body.routes.includes("/episodes/:anilistId"));
});

let server, base, asked, find;
let animeAsked = [];
let pagesAsked = [];
let embedPage = () => new Response("<title>Error - MegaPlay</title>");

const makeFakeAnimeEngine = () => ({
  async fetch(request) {
    const url = new URL(request.url);
    animeAsked.push(url.pathname);
    const json = (body, status = 200) => Response.json(body, { status });
    if (url.pathname === "/episodes/207191") {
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
    if (url.pathname === "/episodes/140842") {
      return json({
        page: 1, mappings: { episodes: null },
        providers: {
          mkissa: { episodes: { sub: [{ number: 0 }, { number: 2 }, { number: 1 }, { number: 1.5 }], dub: [] } },
          reanime: { episodes: { sub: [{ number: 2 }, { number: 4 }], dub: [{ number: 3 }] } },
          anipm: { episodes: {} },
        },
      });
    }
    if (url.pathname === "/episodes/999") return json({ error: "down" }, 500);
    if (url.pathname === "/watch/mkissa/207191/sub/mkissa-1") {
      return json({
        streams: [
          { url: "https://cdn.example/anime/sub.m3u8", type: "hls", server: "HD-1", subtitles: [{ url: "https://cdn.example/sub-en.vtt", label: "English" }] },
          { url: "https://cdn.example/embed-player/1", type: "embed", server: "Player" },
        ],
        headers: { Referer: "https://anime.example/" },
        subtitles: [{ url: "https://cdn.example/top.vtt", label: "English" }],
        intro: { start: 5, end: 65 },
        outro: { start: 1300, end: 1380 },
      });
    }
    if (url.pathname === "/watch/mkissa/207191/dub/mkissa-1") {
      return json({ streams: [{ url: "https://cdn.example/anime/dub.m3u8", type: "hls", server: "HD-1", language: "English" }] });
    }
    if (url.pathname === "/watch/reanime/207191/sub/reanime-1") return json({ error: "no source" }, 502);
    return json({ error: "not found" }, 404);
  },
});

beforeEach(async () => {
  asked = [];
  animeAsked = [];
  pagesAsked = [];
  embedPage = () => new Response("<title>Error - MegaPlay</title>");
  find = async (question) => {
    asked.push(question);
    return fakeMovieStreams(question);
  };
  const handler = createProvider({
    find: (...args) => find(...args),
    key: KEY,
    cacheSeconds: 60,
    anime: { engine: makeFakeAnimeEngine(), fetchPage: async (url) => { pagesAsked.push(url); return embedPage(url); } },
    log: () => {},
  });
  server = createServer((request, response) => { handler(request, response); });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterEach(async () => {
  await new Promise((resolve) => { server.closeAllConnections?.(); server.close(resolve); });
});

const get = (path, token = KEY, init = {}) => fetch(base + path, {
  ...init, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers ?? {}) },
});

test("/health is open and shows the modules; the video routes need the provider key", async () => {
  const health = await get("/health", null);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, modules: { movie_finder: "ok", anime_finder: "ok", hentai_finder: "ok", manga_finder: "ok" } });
  assert.equal((await get("/movie/550", null)).status, 403);
  assert.equal((await get("/movie/550", "wrong")).status, 403);
  assert.equal((await get("/anime/207191/1", "wrong")).status, 403);
  assert.equal(asked.length, 0);
  assert.equal(animeAsked.length, 0);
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

  find = async () => { throw new Error("all sources down"); };
  const soft = await get("/movie/551?direct=1");
  assert.equal(soft.status, 200);
  const body = await soft.json();
  assert.ok(body.embeds.length >= 20);
  assert.deepEqual(body.streams, []);
  assert.deepEqual(body.trace[1], { provider: "direct", step: "source", status: "error", ms: 0, note: "all sources down" });
});

test("series: /series/{tmdbId}/{season}/{episode} (also /tv and the /api prefix)", async () => {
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

test("anime: embeds at once; ?direct=1 joins the in-process sources, streams, embeds, intro and outro", async () => {
  const quick = await (await get("/anime/207191/1")).json();
  assert.equal(quick.kind, "anime");
  assert.equal(quick.cmsId, 207191);
  assert.equal(quick.audio, "sub");
  assert.deepEqual(quick.embeds, [{ server: "AniSrc", url: "https://anisrc.ru/embed/anime/207191/1-sub?autoplay=1&autonext=0&ds_lang=en", language: "", country: "JP" }]);
  assert.deepEqual(quick.streams, []);
  assert.equal(animeAsked.length, 0);

  const direct = await (await get("/anime/207191/1?direct=1")).json();
  assert.ok(animeAsked.includes("/episodes/207191"));
  assert.ok(animeAsked.includes("/watch/mkissa/207191/sub/mkissa-1"));
  assert.equal(direct.streams.length, 1);
  const stream = direct.streams[0];
  assert.equal(stream.url, "https://cdn.example/anime/sub.m3u8");
  assert.equal(stream.type, "hls");
  assert.equal(stream.server, "Mkissa · HD-1");
  assert.equal(stream.language, "sub");
  assert.equal(stream.origin, "mkissa");
  assert.deepEqual(stream.headers, { Referer: "https://anime.example/" });
  assert.deepEqual(stream.subtitles, [
    { url: "https://cdn.example/sub-en.vtt", language: "English", label: "English" },
    { url: "https://cdn.example/top.vtt", language: "English", label: "English" },
  ]);
  assert.deepEqual(direct.intro, { start: 5, end: 65 });
  assert.deepEqual(direct.outro, { start: 1300, end: 1380 });
  assert.deepEqual(direct.embeds, [
    { server: "AniSrc", url: "https://anisrc.ru/embed/anime/207191/1-sub?autoplay=1&autonext=0&ds_lang=en", language: "", country: "JP" },
    { url: "https://cdn.example/embed-player/1", server: "Mkissa · Player", language: "sub", country: "" },
  ]);
  const byProvider = Object.fromEntries(direct.trace.slice(1).map((entry) => [entry.provider, entry]));
  assert.equal(byProvider.mkissa.status, "ok");
  assert.equal(byProvider.mkissa.note, "1 stream(s)");
  assert.equal(byProvider.reanime.status, "error");
  assert.equal(byProvider.reanime.note, "502 /watch/reanime/207191/sub/reanime-1");

  const episodesAsked = animeAsked.filter((path) => path === "/episodes/207191").length;
  await get("/anime/207191/1?direct=1");
  assert.equal(animeAsked.filter((path) => path === "/episodes/207191").length, episodesAsked); // remembered

  const dub = await (await get("/api/anime/207191/1?direct=1&audio=dub")).json();
  assert.equal(dub.audio, "dub");
  assert.equal(dub.streams[0].url, "https://cdn.example/anime/dub.m3u8");
  assert.equal(dub.streams[0].language, "English");
  assert.equal(dub.embeds[0].url, "https://anisrc.ru/embed/anime/207191/1-dub?autoplay=1&autonext=0&ds_lang=en");

  const down = await get("/anime/999/1?direct=1");
  assert.equal(down.status, 200);
  const downBody = await down.json();
  assert.equal(downBody.embeds[0].url, "https://anisrc.ru/embed/anime/999/1-sub?autoplay=1&autonext=0&ds_lang=en");
  assert.deepEqual(downBody.streams, []);
  assert.equal(downBody.trace[1].status, "error");
  assert.equal(downBody.trace[1].note, "500 /episodes/999");
});

test("anime: MegaPlay, then VidNest, only when they have the episode (one check for both)", async () => {
  const servers = async (path) => (await (await get(path)).json()).embeds.map((embed) => embed.server);
  const page = "https://megaplay.buzz/stream/ani/50/1/dub";

  assert.deepEqual(await servers("/anime/50/1?audio=dub"), ["AniSrc"]); // its error page
  assert.deepEqual(await servers("/anime/50/1?audio=dub"), ["AniSrc"]);
  assert.deepEqual(pagesAsked, [page]); // remembered

  embedPage = () => new Response("<title>File 36088 - MegaPlay</title>");
  const body = await (await get("/anime/50/1?audio=sub")).json();
  assert.deepEqual(body.embeds[1], { server: "MegaPlay", url: "https://megaplay.buzz/stream/ani/50/1/sub", language: "", country: "JP" });
  assert.deepEqual(body.embeds[2], { server: "VidNest", url: "https://vidnest.fun/animepahe/50/1/sub", language: "", country: "JP" });
  assert.equal(body.embeds.length, 3);
  assert.deepEqual(pagesAsked, [page, "https://megaplay.buzz/stream/ani/50/1/sub"]);

  // Not known (refused, unknown page or no answer): the server stays, and the next question checks again.
  for (const [i, bad] of [() => new Response("no", { status: 403 }), () => new Response("<title>Just a moment</title>"), () => { throw new Error("down"); }].entries()) {
    embedPage = bad;
    assert.deepEqual(await servers(`/anime/6${i}/1`), ["AniSrc", "MegaPlay", "VidNest"]);
    await servers(`/anime/6${i}/1`);
    assert.equal(pagesAsked.filter((url) => url.includes(`/6${i}/`)).length, 2);
  }
  embedPage = () => new Response("", { status: 404 });
  assert.deepEqual(await servers("/anime/70/1"), ["AniSrc"]);
});

test("anime episode list: the whole numbers of all the sources; an error gives an empty list and is asked again", async () => {
  const list = await (await get("/anime/140842/episodes")).json();
  assert.equal(list.kind, "anime");
  assert.deepEqual(list.episodes, [1, 2, 3, 4]);
  assert.deepEqual(list.trace.map((t) => t.provider), ["mkissa", "reanime"]);
  await get("/api/anime/140842/episodes");
  assert.equal(animeAsked.filter((path) => path === "/episodes/140842").length, 1); // remembered
  for (let i = 0; i < 2; i++) {
    const down = await get("/anime/999/episodes");
    assert.equal(down.status, 200);
    assert.deepEqual((await down.json()).episodes, []);
  }
  assert.equal(animeAsked.filter((path) => path === "/episodes/999").length, 2);
  assert.equal((await get("/anime/abc/episodes")).status, 400);
  assert.equal((await get("/anime/140842/episodes", "wrong")).status, 403);
});

test("bad questions and unknown paths are refused; the old gateway and finder paths are gone", async () => {
  for (const path of ["/movie/0", "/movie/abc", "/series/1396/0/1", "/series/1396/1/x", "/movie/550?imdb=bad", "/anime/0/1", "/anime/207191/0", "/anime/abc/1"]) {
    assert.equal((await get(path)).status, 400, path);
  }
  assert.equal((await get("/person/550")).status, 404);
  assert.equal((await get("/watch/movie/550")).status, 404);
  assert.equal((await get("/api/episodes/21")).status, 404);
  assert.equal((await get("/api/proxy?url=x")).status, 404);
  assert.equal((await get("/movie/550", KEY, { method: "POST" })).status, 405);
  assert.equal(asked.length, 0);
  assert.equal(animeAsked.length, 0);
});
