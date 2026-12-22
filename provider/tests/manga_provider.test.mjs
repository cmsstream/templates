// Tests of the manga provider: MangaDex mapping (AniList / MangaUpdates / title -> chapters -> at-home pages) and
// the /manga/chapters, /manga/pages, /manga/sources routes of the provider server. No network: fetchJson and the
// source are fakes.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { afterEach, beforeEach, test } from "node:test";
import { createMangaDex } from "../manga_provider/mangadex.mjs";
import { createProvider } from "../server.mjs";

const MAIN = "64a93898-3c15-4285-b304-3f23a6d825c6";
const CHAPTERS = "a9d56469-b8d7-4bc5-8203-44c289b1c53a";

test("MangaDex: non-browser UA, mapping by AniList id, feed chapters deduped, at-home pages", async () => {
  const calls = [];
  const fetchJson = async (url, init) => {
    calls.push({ url, ua: init.headers["User-Agent"] });
    const u = new URL(url);
    if (u.pathname === "/manga") {
      return {
        status: 200,
        json: {
          data: [
            { id: "other", attributes: { title: { en: "Sousou no Frieren: Betsutan" }, links: { al: "220518" } } },
            { id: MAIN, attributes: { title: { en: "Sousou no Frieren" }, links: { al: "118586", mu: "1o4tgtp", mal: "126287" } } },
          ],
        },
      };
    }
    if (u.pathname === `/manga/${MAIN}/feed`) {
      const lang = u.searchParams.get("translatedLanguage[]");
      if (lang === "fr") return { status: 200, json: { data: [] } };
      return {
        status: 200,
        json: {
          data: [
            { id: CHAPTERS, attributes: { chapter: "2", volume: "1", title: "The Land with No Hero", translatedLanguage: "en", pages: 24, publishAt: "2026-12-08T22:00:14+00:00" } },
            { id: "dup", attributes: { chapter: "2", volume: "1", title: "Duplicate group", translatedLanguage: "en", pages: 20, publishAt: "2026-12-08T22:00:14+00:00" } },
            { id: "ext", attributes: { chapter: "1", title: "Official", translatedLanguage: "en", pages: 0, externalUrl: "https://example.com" } },
          ],
        },
      };
    }
    if (u.pathname === "/at-home/server/" + CHAPTERS) {
      return {
        status: 200,
        json: {
          baseUrl: "https://cmdxd98sb0x3yprd.mangadex.network", chapter: { hash: "abc123", data: ["1.png", "2.png"] },
        },
      };
    }
    return { status: 404, json: null };
  };
  const md = createMangaDex({ fetchJson });
  assert.equal(md.name, "mangadex");
  assert.deepEqual(md.ratingsOf(""), ["safe", "suggestive"]);
  assert.deepEqual(md.ratingsOf("safe,suggestive,erotica"), ["safe", "suggestive", "erotica"]);
  const result = await md.findChapters({ anilist: "118586", mangaupdates: "", title: "Sousou no Frieren", language: "fr", rating: "safe,suggestive" });
  assert.equal(result.mangaId, MAIN);
  assert.equal(result.language, "en"); // fr has no chapter: falls back to en
  assert.equal(result.chapters.length, 1);
  assert.deepEqual(result.chapters[0], {
    id: CHAPTERS, number: "2", volume: "1", title: "The Land with No Hero", language: "en", pages: 24, date: "2026-12-08",
  });
  assert.ok(calls.every((call) => /ScoplitManga/.test(call.ua) && !/Mozilla/.test(call.ua)));
  assert.ok(calls.some((call) => call.url.includes("translatedLanguage%5B%5D=fr")));
  assert.ok(calls.some((call) => call.url.includes("translatedLanguage%5B%5D=en")));
  const pages = await md.pagesOf({ chapter: CHAPTERS });
  assert.deepEqual(pages.pages, [
    { url: "https://cmdxd98sb0x3yprd.mangadex.network/data/abc123/1.png" },
    { url: "https://cmdxd98sb0x3yprd.mangadex.network/data/abc123/2.png" },
  ]);
  await assert.rejects(() => md.pagesOf({ chapter: "bad" }), /bad chapter id/);
  // a title with no matching link is refused, unless the title is exactly the same
  const noId = await md.findChapters({ anilist: "999999", title: "Sousou no Frieren", language: "en" });
  assert.equal(noId.mangaId, MAIN); // exact title fallback
  const none = await md.findChapters({ anilist: "999999", title: "Nothing Else", language: "en" });
  assert.deepEqual(none.chapters, []);
});

let server, base;
const fakeSource = {
  name: "mangadex",
  async findChapters({ anilist, title, language }) {
    return {
      mangaId: "m1", language: language || "en",
      chapters: [{ id: CHAPTERS, number: "1", volume: null, title: "Start", language: language || "en", pages: 2, date: "2026-01-01" }],
      trace: [{ provider: "mangadex", step: "chapters", status: "ok", note: `${title || anilist} 1 chapter(s)` }],
    };
  },
  async pagesOf({ chapter }) {
    return { pages: [{ url: `https://example.net/${chapter}/1.png` }], trace: [{ provider: "mangadex", step: "pages", status: "ok", note: "1 page(s)" }] };
  },
};
let providerOptions = {};
beforeEach(async () => {
  const handler = createProvider({
    find: async () => ({ streams: [], trace: [] }), key: "provider-key", mangaKey: "media-key", log: () => {},
    manga: { apiBase: "https://api.test", cacheDir: "/tmp/no", cooldown: 9999, harvest: async () => { throw new Error("no"); } },
    mangaProvider: { sources: { mangadex: fakeSource } },
    ...providerOptions,
  });
  server = createServer((request, response) => { handler(request, response); });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterEach(async () => {
  await new Promise((resolve) => { server.closeAllConnections?.(); server.close(resolve); });
});
const get = (path, key = "media-key") => fetch(base + path, { headers: key ? { "X-Media-Key": key } : {} });

test("provider routes: requires X-Media-Key; /manga/chapters, /manga/pages, /manga/sources; bad input", async () => {
  assert.equal((await get("/manga/chapters?anilist=118586", null)).status, 403);
  assert.equal((await get("/manga/chapters?anilist=118586", "wrong")).status, 403);
  const chapters = await (await get("/manga/chapters?source=mangadex&anilist=118586&title=Frieren&lang=fr")).json();
  assert.equal(chapters.status, "ok");
  assert.equal(chapters.source, "mangadex");
  assert.equal(chapters.mangaId, "m1");
  assert.equal(chapters.language, "fr");
  assert.equal(chapters.chapters.length, 1);
  assert.equal(chapters.chapters[0].id, CHAPTERS);
  assert.equal((await get("/manga/chapters")).status, 400);
  assert.equal((await get("/manga/chapters?source=nope&anilist=1")).status, 400);
  const pages = await (await get(`/manga/pages?source=mangadex&chapter=${CHAPTERS}`)).json();
  assert.deepEqual(pages.pages, [{ url: `https://example.net/${CHAPTERS}/1.png` }]);
  assert.equal((await get("/manga/pages")).status, 400);
  const sources = await (await get("/manga/sources")).json();
  assert.deepEqual(sources.sources, [{ id: "mangadex", name: "MangaDex", languages: "many" }]);
  // the old routes still belong to the picture module, not to the new provider
  assert.equal((await get("/manga/image?path=/bad")).status, 403);
});
