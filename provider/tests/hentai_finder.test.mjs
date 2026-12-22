// Tests of the adult anime finder (hentai_finder): source parsers on saved page shapes, aggregation, cache,
// errors/timeouts and the /anime-adult route of the provider server. No network: the HTTP client and the lookup
// are fakes.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { afterEach, beforeEach, test } from "node:test";
import { createHentaiFinder, lookupAniList } from "../hentai_finder/index.mjs";
import { find as findHentaiGasm, parseSearch as gasmSearch, extractFile, episodeInfo } from "../hentai_finder/sources/hentaigasm.mjs";
import { find as findHentaiHaven, listEpisodes as havenEpisodes, extractM3u8, parseSearch as havenSearch } from "../hentai_finder/sources/hentaihaven.mjs";
import { find as findHentaiSea, extractMp4, parseSearch as seaSearch } from "../hentai_finder/sources/hentaisea.mjs";
import { find as findHentaiWorld, listEpisodes as worldEpisodes, parseVideoPage } from "../hentai_finder/sources/hentaiworld.mjs";
import { titleScore, normalizeTitle, plain, versionOf, pageTitles } from "../hentai_finder/match.mjs";
import { createProvider } from "../server.mjs";

test("text helpers compare titles after HTML, accents and punctuation", () => {
  assert.equal(plain("<b>Overflow</b> &amp; <i>More</i>"), "Overflow & More");
  assert.equal(normalizeTitle("Sare Tsuma wa Ubawaretai!"), "sare tsuma wa ubawaretai");
  assert.equal(titleScore("Overflow", "overflow"), 1);
  assert.ok(titleScore("Harem Camp!", "Harem Camp") > 0.95);
  assert.ok(titleScore("Real Eroge Situation! 2 The Animation", "Real Eroge Situation 2") > 0.55);
  assert.ok(titleScore("Overflow", "Sare Tsuma wa Ubawaretai") < 0.2);
  assert.equal(versionOf("Overflow Episode 1 Uncensored Hentai"), "uncensored");
  assert.equal(versionOf("Some Censored Release"), "censored");
  assert.equal(versionOf("overflow-uncensored-1-subbed"), "uncensored");
  assert.equal(versionOf("Overflow Episode 1"), "");
  // the page title only: the navigation of the site also says "Uncensored" on every page
  assert.equal(pageTitles('<title>Overflow Episode 1 | Site</title><nav>Uncensored Censored</nav>'), "Overflow Episode 1 | Site");
  assert.equal(versionOf(pageTitles('<title>Overflow Episode 1 | Site</title><nav>Uncensored Censored</nav>')), "");
});

test("hentaiworld: series page gives the episode, video page gives the master playlist and the MP4", async () => {
  const asked = [];
  const http = {
    async get(session, url) {
      asked.push(url);
      if (url.includes("/?s=Overflow")) {
        return { status: 200, text: '<a href="/series/overflow">Overflow</a><a href="/videos/overflow-episode-1">Overflow Episode 1</a><a href="/videos/overflow-episode-2">Overflow Episode 2</a>' };
      }
      if (url.endsWith("/series/overflow")) {
        return { status: 200, text: '<a href="/videos/overflow-episode-1">1</a><a href="/videos/overflow-episode-2">2</a>' };
      }
      if (url.endsWith("/videos/overflow-episode-2")) {
        return {
          status: 200,
          text: '<title>Overflow Episode 2 Uncensored Hentai | HentaiWorld</title><source src="https://cdn.hentaiworld.tv/a/b/hls/master.m3u8"><a href="https://cdn.hentaiworld.tv/a/b/video.mp4">dl</a><a href="https://cdn.hentaiworld.tv/a/b/preview.mp4">p</a>',
        };
      }
      return { status: 404, text: "" };
    },
  };
  const result = await findHentaiWorld({ titles: ["Overflow"], episode: 2, http });
  assert.equal(result.note, "overflow-episode-2");
  assert.equal(result.streams.length, 2);
  assert.deepEqual(result.streams[0], {
    url: "https://cdn.hentaiworld.tv/a/b/hls/master.m3u8", type: "hls", server: "HentaiWorld", quality: "auto",
    language: "en", headers: { Referer: "https://hentaiworld.tv/" }, subtitles: [], origin: "hentaiworld", version: "uncensored",
  });
  assert.equal(result.streams[1].url, "https://cdn.hentaiworld.tv/a/b/video.mp4");
  assert.equal(result.streams[1].type, "mp4");
  assert.ok(asked.some((url) => url.endsWith("/series/overflow")));
  // the search results alone also work when the series page does not list the episode
  assert.deepEqual(parseVideoPage("<p>nothing</p>"), []);
});

test("hentaihaven: JSON search -> episode link -> JSON-LD contentUrl", async () => {
  const http = {
    async get(session, url) {
      if (url.startsWith("https://hentaihaven.xxx/api/manga/?")) {
        return { status: 200, text: JSON.stringify({ data: [{ slug: "overflow-hentai", title: { rendered: "Overflow Hentai" } }] }) };
      }
      if (url.endsWith("/watch/overflow-hentai/")) {
        return { status: 200, text: '<a href="/watch/overflow-hentai/episode-1/">1</a><a href="/watch/overflow-hentai/episode-2/">2</a>' };
      }
      if (url.endsWith("/watch/overflow-hentai/episode-2/")) {
        return {
          status: 200,
          text: '<script type="application/ld+json">{"@type":"VideoObject","contentUrl":"https://octopusmanifest.org/x/playlist.m3u8"}</script>',
        };
      }
      if (url.endsWith("/series/censored/")) {
        return { status: 200, text: '<a href="/watch/overflow-hentai/">Overflow Hentai</a>' };
      }
      if (url.endsWith("/series/uncensored/")) return { status: 200, text: "" };
      return { status: 404, text: "" };
    },
  };
  const result = await findHentaiHaven({ titles: ["Overflow"], episode: 2, http });
  assert.equal(result.note, "overflow-hentai");
  assert.equal(result.streams.length, 1);
  assert.deepEqual(result.streams[0], {
    url: "https://octopusmanifest.org/x/playlist.m3u8", type: "hls", server: "HentaiHaven", quality: "auto",
    language: "en", headers: { Referer: "https://hentaihaven.xxx/" }, subtitles: [], origin: "hentaihaven", version: "censored",
  });
  assert.equal(havenSearch('{"data":[{"slug":"a","title":{"rendered":"A"}}]}')[0].slug, "a");
  assert.equal(havenSearch("not json").length, 0);
  assert.equal(extractM3u8('<script type="application/ld+json">{"contentUrl":"https://cdn.example/x.m3u8"}</script>'), "https://cdn.example/x.m3u8");
  // a single-video watch page: the stream is in the watch page itself
  assert.equal(extractM3u8('<meta property="x" content="https://cdn.example/preview.m3u8">'), "");
});

test("hentaisea: search cards -> video page JSON-LD MP4", async () => {
  const search = '<h3 class="card__title"><a href="/video/real-eroge-situation-2-episode-1">Real Eroge Situation! 2 - Episode 1</a></h3>'
    + '<h3 class="card__title"><a href="/video/real-eroge-situation-2-episode-2">Real Eroge Situation! 2 - Episode 2 UNCENSORED</a></h3>';
  assert.equal(seaSearch(search).length, 2);
  const http = {
    async get(session, url) {
      if (url.includes("/search?q=")) return { status: 200, text: search };
      if (url.endsWith("/video/real-eroge-situation-2-episode-2")) {
        return { status: 200, text: '<script type="application/ld+json">{"@type":"VideoObject","contentUrl":"https://hentaisea.com/stream/8112.mp4"}</script>' };
      }
      return { status: 404, text: "" };
    },
  };
  const result = await findHentaiSea({ titles: ["Real Eroge Situation! 2 The Animation"], episode: 2, http });
  assert.equal(result.note, "real-eroge-situation-2-episode-2");
  assert.deepEqual(result.streams[0], {
    url: "https://hentaisea.com/stream/8112.mp4", type: "mp4", server: "Hentaisea", quality: "HD", language: "en",
    headers: { Referer: "https://hentaisea.com/" }, subtitles: [], origin: "hentaisea", version: "uncensored",
  });
  assert.equal(extractMp4('<p>"https://hentaisea.com/stream/99.mp4"</p>'), "https://hentaisea.com/stream/99.mp4");
});

test("hentaigasm: search -> JW Player file, episode numbers in slugs and spaces encoded", async () => {
  assert.deepEqual(episodeInfo("overflow-uncensored-1-subbed"), { episode: 1, base: "overflow" });
  assert.deepEqual(episodeInfo("overflow-uncensored-season-1-subbed"), { episode: null, base: "overflow" });
  assert.deepEqual(episodeInfo("real-eroge-situation-2-episode-1"), { episode: 1, base: "real eroge situation 2" });
  const search = '<a href="https://hentaigasm.com/overflow-uncensored-1-subbed/">Overflow Uncensored 1 Subbed</a>'
    + '<a href="https://hentaigasm.com/overflow-uncensored-2-subbed/">Overflow Uncensored 2 Subbed</a>'
    + '<a href="https://hentaigasm.com/genre/series/">Series</a>';
  assert.equal(gasmSearch(search).length, 2);
  const http = {
    async get(session, url) {
      if (url.includes("/?s=")) return { status: 200, text: search };
      if (url.endsWith("/overflow-uncensored-2-subbed/")) {
        return { status: 200, text: '<script>jwplayer("player_01").setup({ file: "https://hgasm2.com/Overflow Uncensored 2 Subbed.mp4", width: "620" });</script>' };
      }
      return { status: 404, text: "" };
    },
  };
  const result = await findHentaiGasm({ titles: ["Overflow"], episode: 2, http });
  assert.equal(result.note, "overflow-uncensored-2-subbed");
  assert.equal(result.streams[0].url, "https://hgasm2.com/Overflow%20Uncensored%202%20Subbed.mp4");
  assert.equal(result.streams[0].type, "mp4");
  assert.equal(result.streams[0].version, "uncensored");
  assert.equal(extractFile('<script>file: "https://a.example/x y.mp4"</script>'), "https://a.example/x%20y.mp4");
});

test("episode list: HentaiWorld series page and HentaiHaven watch page give the episode numbers", async () => {
  const worldHttp = {
    async get(session, url) {
      if (url.includes("/?s=Overflow")) return { status: 200, text: '<a href="/series/overflow">Overflow</a>' };
      if (url.endsWith("/series/overflow")) {
        return { status: 200, text: '<a href="/videos/overflow-episode-1">1</a><a href="/videos/overflow-episode-2">2</a>' };
      }
      return { status: 404, text: "" };
    },
  };
  assert.deepEqual(await worldEpisodes({ titles: ["Overflow"], http: worldHttp }), [1, 2]);

  const havenHttp = {
    async get(session, url) {
      if (url.startsWith("https://hentaihaven.xxx/api/manga/?")) {
        return { status: 200, text: JSON.stringify({ data: [{ slug: "overflow-hentai", title: { rendered: "Overflow Hentai" } }] }) };
      }
      if (url.endsWith("/watch/overflow-hentai/")) {
        return { status: 200, text: '<a href="/watch/overflow-hentai/episode-1/">1</a><a href="/watch/overflow-hentai/episode-2/">2</a>' };
      }
      return { status: 404, text: "" };
    },
  };
  assert.deepEqual(await havenEpisodes({ titles: ["Overflow"], http: havenHttp }), [1, 2]);
});

test("finder episodes: numbers from all sources, sorted and unique, cached", async () => {
  let lookups = 0;
  let calls = 0;
  const finder = createHentaiFinder({
    lookup: async () => {
      lookups++;
      return { titles: ["Sare Tsuma wa Ubawaretai"], episodes: null, adult: true };
    },
    finders: [
      { name: "a", find: async () => ({ streams: [] }), episodes: async () => { calls++; return [2, 1]; } },
      { name: "b", find: async () => ({ streams: [] }), episodes: async () => [2, 3] },
      { name: "c", find: async () => ({ streams: [] }) },
    ],
  });
  const answer = await finder.episodes(212575);
  assert.deepEqual(answer, {
    status: "ok", kind: "anime_adult", cmsId: 212575, episodes: [1, 2, 3],
    trace: [
      { provider: "a", step: "episodes", status: "ok", ms: answer.trace[0].ms, note: "2 episode(s)" },
      { provider: "b", step: "episodes", status: "ok", ms: answer.trace[1].ms, note: "2 episode(s)" },
    ],
  });
  await finder.episodes(212575);
  assert.equal(calls, 1);
  assert.equal(lookups, 1);
});

test("finder: embeds first, direct streams aggregate, duplicate URLs removed, server names unique, answer cached", async () => {
  let lookups = 0;
  const calls = [];
  const finder = createHentaiFinder({
    lookup: async (id) => {
      lookups++;
      assert.equal(id, 113417);
      return { titles: ["Overflow"], episodes: 8, adult: true };
    },
    finders: [
      {
        name: "first",
        async find({ titles, episode }) {
          calls.push(["first", titles, episode]);
          return {
            streams: [
              { url: "https://cdn.example/censored.m3u8", type: "hls", server: "Same", version: "censored", quality: "auto", headers: { Referer: "https://a.example/" } },
              { url: "https://cdn.example/uncensored.m3u8", type: "hls", server: "Same", version: "uncensored", quality: "auto", headers: { Referer: "https://a.example/" } },
              { url: "http://insecure.example/x.mp4", type: "mp4", server: "Bad" },
              { url: "https://cdn.example/uncensored.m3u8", type: "hls", server: "Duplicate", version: "uncensored" },
            ],
            note: "series/overflow",
          };
        },
      },
      {
        name: "second",
        async find() {
          calls.push(["second"]);
          return {
            streams: [
              { url: "https://cdn.example/uncensored.m3u8", type: "hls", server: "Other", version: "uncensored" },
              { url: "https://cdn.example/two.mp4", type: "mp4", server: "Other", subtitles: [{ url: "https://cdn.example/s.vtt", language: "en" }] },
            ],
          };
        },
      },
    ],
    cacheSeconds: 60,
  });
  const quick = await finder.answer({ kind: "anime_adult", anilistId: 113417, episode: 1 });
  assert.equal(quick.kind, "anime_adult");
  assert.equal(quick.cmsId, 113417);
  assert.deepEqual(quick.embeds, []);
  assert.deepEqual(quick.streams, []);
  assert.equal(calls.length, 0);
  assert.equal(lookups, 0);

  const direct = await finder.answer({ kind: "anime_adult", anilistId: 113417, episode: 1 }, { direct: true });
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], ["first", ["Overflow"], 1]);
  assert.equal(direct.streams.length, 3);
  // uncensored first, then unspecified, then censored; the server name says the version
  assert.equal(direct.streams[0].url, "https://cdn.example/uncensored.m3u8");
  assert.equal(direct.streams[0].server, "Same (Uncensored)");
  assert.equal(direct.streams[0].version, "uncensored");
  assert.equal(direct.streams[0].origin, "first");
  assert.equal(direct.streams[0].language, "en");
  assert.deepEqual(direct.streams[0].headers, { Referer: "https://a.example/" });
  assert.equal(direct.streams[1].url, "https://cdn.example/two.mp4");
  assert.equal(direct.streams[1].server, "Other");
  assert.equal(direct.streams[1].version, "");
  assert.equal(direct.streams[1].subtitles[0].url, "https://cdn.example/s.vtt");
  assert.equal(direct.streams[2].url, "https://cdn.example/censored.m3u8");
  assert.equal(direct.streams[2].server, "Same (Censored)");
  assert.equal(direct.streams[2].version, "censored");
  assert.equal(direct.trace[0].provider, "embeds");
  assert.equal(direct.trace[1].provider, "first");
  assert.equal(direct.trace[1].status, "ok");
  assert.equal(direct.trace[1].note, "2 stream(s) - series/overflow");
  assert.equal(direct.trace[2].provider, "second");
  await finder.answer({ kind: "anime_adult", anilistId: 113417, episode: 1 }, { direct: true });
  assert.equal(calls.length, 2); // remembered
  assert.equal(lookups, 1);
});

test("finder: a lookup error and a failing or slow source are trace lines, never a crash", async () => {
  const broken = createHentaiFinder({ lookup: async () => { throw new Error("anilist down"); }, finders: [] });
  const noTitle = await broken.answer({ kind: "anime_adult", anilistId: 1, episode: 1 }, { direct: true });
  assert.equal(noTitle.status, "ok");
  assert.deepEqual(noTitle.streams, []);
  assert.equal(noTitle.trace[1].provider, "anilist");
  assert.equal(noTitle.trace[1].status, "error");
  assert.equal(noTitle.trace[1].note, "anilist down");

  const finder = createHentaiFinder({
    lookup: async () => ({ titles: ["Overflow"], episodes: 8, adult: true }),
    sourceTimeoutMs: 40,
    finders: [
      { name: "boom", async find() { throw new Error("blocked"); } },
      { name: "slow", async find() { await new Promise((resolve) => setTimeout(resolve, 250)); return { streams: [] }; } },
      { name: "none", async find() { return { streams: [], note: "no episode 3" }; } },
    ],
  });
  const started = Date.now();
  const answer = await finder.answer({ kind: "anime_adult", anilistId: 5, episode: 3 }, { direct: true });
  assert.ok(Date.now() - started < 230, "the slow source is cut by its time limit");
  assert.equal(answer.status, "ok");
  assert.deepEqual(answer.embeds, []);
  const trace = Object.fromEntries(answer.trace.slice(1).map((line) => [line.provider, line]));
  assert.equal(trace.boom.status, "error");
  assert.equal(trace.boom.note, "blocked");
  assert.equal(trace.slow.status, "error");
  assert.match(trace.slow.note, /timeout 40 ms/);
  assert.equal(trace.none.status, "empty");
  assert.equal(trace.none.note, "no stream - no episode 3");
});

test("AniList lookup: titles from the GraphQL answer; errors are clear", async () => {
  const ok = { async get(session, url, options) { return { status: 200, text: JSON.stringify({ data: { Media: { id: 113417, isAdult: true, episodes: 8, title: { romaji: "Overflow", english: "Overflow", native: "おーばーふろぉ" }, synonyms: ["Overflow", "OVA"] } } }) }; } };
  const info = await lookupAniList(113417, ok);
  assert.deepEqual(info, { titles: ["Overflow", "おーばーふろぉ", "OVA"], episodes: 8, adult: true });
  const bad = await lookupAniList(1, { async get() { return { status: 500, text: "" }; } }).catch((error) => error);
  assert.match(bad.message, /anilist HTTP 500/);
  const missing = await lookupAniList(1, { async get() { return { status: 200, text: "{}" }; } }).catch((error) => error);
  assert.match(missing.message, /not found/);
});

let server, base, asked;
const adultFinders = [];
beforeEach(async () => {
  asked = [];
  adultFinders.length = 0;
  const handler = createProvider({
    find: async () => ({ streams: [], trace: [] }),
    key: "provider-key",
    log: () => {},
    adult: {
      lookup: async (id) => {
        asked.push(["lookup", id]);
        return { titles: ["Overflow"], episodes: 8, adult: true };
      },
      finders: adultFinders,
    },
  });
  server = createServer((request, response) => { handler(request, response); });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterEach(async () => {
  adultFinders.length = 0;
  await new Promise((resolve) => { server.closeAllConnections?.(); server.close(resolve); });
});

const get = (path, token = "provider-key") => fetch(base + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });

test("provider route: /anime-adult/{id}/{episode} (also /hentai and /api prefixes), key and bad ids", async () => {
  adultFinders.push({
    name: "fake",
    async find({ episode }) {
      return { streams: [{ url: `https://cdn.example/ep-${episode}.mp4`, type: "mp4", server: "Fake", quality: "HD", version: "uncensored" }] };
    },
  });
  const quick = await get("/anime-adult/113417/2");
  assert.equal(quick.status, 200);
  const quickBody = await quick.json();
  assert.equal(quickBody.kind, "anime_adult");
  assert.deepEqual(quickBody.embeds, []);
  assert.deepEqual(quickBody.streams, []);
  assert.equal(asked.length, 0);

  const direct = await (await get("/anime-adult/113417/2?direct=1")).json();
  assert.equal(direct.kind, "anime_adult");
  assert.equal(direct.cmsId, 113417);
  assert.equal(direct.streams[0].url, "https://cdn.example/ep-2.mp4");
  assert.equal(direct.streams[0].server, "Fake (Uncensored)");
  assert.equal(direct.streams[0].origin, "fake");
  assert.equal(direct.streams[0].version, "uncensored");

  const alias = await (await get("/api/hentai/113417/2?direct=1")).json();
  assert.equal(alias.streams[0].url, "https://cdn.example/ep-2.mp4");
  assert.equal((await get("/anime-adult/113417/2", null)).status, 403);
  for (const path of ["/anime-adult/0/1", "/anime-adult/abc/1", "/anime-adult/113417/0", "/hentai/113417/x"]) {
    assert.equal((await get(path)).status, 400, path);
  }
  const health = await (await fetch(`${base}/health`)).json();
  assert.equal(health.modules.hentai_finder, "ok");
});

test("provider route: /anime-adult/{id}/episodes (also /api and /hentai), bad id", async () => {
  adultFinders.push({
    name: "fake",
    async find() { return { streams: [] }; },
    async episodes() { return [1, 2, 4]; },
  });
  const answer = await (await get("/anime-adult/212575/episodes")).json();
  assert.equal(answer.kind, "anime_adult");
  assert.equal(answer.cmsId, 212575);
  assert.deepEqual(answer.episodes, [1, 2, 4]);
  const alias = await (await get("/api/hentai/212575/episodes")).json();
  assert.deepEqual(alias.episodes, [1, 2, 4]);
  assert.equal((await get("/anime-adult/abc/episodes")).status, 400);
  assert.equal((await get("/anime-adult/0/episodes")).status, 400);
  assert.equal((await get("/anime-adult/212575/episodes", null)).status, 403);
});
