// The manga provider module: chapters and page pictures of a series for the manga templates.
// It answers under /manga/chapters, /manga/pages and /manga/sources (X-Media-Key: MANGA_MEDIA_KEY), the same key
// and base path as the old manga_finder picture module.
//   sources: mangadex (normal + adult ratings, safe/suggestive by default; more sources can be added beside it).
// The CMS relays the JSON to the template Workers (public_manga_provider); the browser never sees the key.
import { timingSafeEqual } from "node:crypto";
import { createMangaDex } from "./mangadex.mjs";

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

function send(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

/**
 * sources: { mangadex: { findChapters(q), pagesOf({ chapter }) } } (createMangaDex() by default; a fake in tests).
 */
export function createMangaProvider({
  key = process.env.MANGA_MEDIA_KEY || process.env.MEDIA_KEY || "",
  sources = { mangadex: createMangaDex() },
  log = () => {},
} = {}) {
  const routes = new Set(["chapters", "pages", "sources"]);
  return {
    async handle(request, response, url) {
      const pathname = url.pathname.replace(/\/+$/, "") || "/";
      if (!pathname.startsWith("/manga/")) return false;
      const route = pathname.slice("/manga/".length);
      if (!routes.has(route)) return false;
      if (request.method !== "GET") {
        send(response, 405, { status: "error", error: "method not allowed" });
        return true;
      }
      const token = String(request.headers["x-media-key"] || "");
      if (!key || !token || !same(token, key)) {
        send(response, 403, { status: "error", error: "not permitted" });
        return true;
      }
      try {
        if (route === "sources") {
          send(response, 200, {
            status: "ok",
            sources: Object.values(sources).map((source) => ({
              id: source.name || "mangadex",
              name: source.name === "mangadex" ? "MangaDex" : (source.name || "Manga"),
              languages: "many",
            })),
          });
          return true;
        }
        const params = url.searchParams;
        const sourceId = (params.get("source") || "mangadex").toLowerCase();
        const source = sources[sourceId];
        if (!source) {
          send(response, 400, { status: "error", error: "unknown source" });
          return true;
        }
        if (route === "chapters") {
          const anilist = /^\d{1,9}$/.test(params.get("anilist") || "") ? params.get("anilist") : "";
          const mal = /^\d{1,9}$/.test(params.get("mal") || "") ? params.get("mal") : "";
          const mangaupdates = /^[a-z0-9_-]{1,32}$/i.test(params.get("mangaupdates") || "") ? params.get("mangaupdates") : "";
          const title = String(params.get("title") || "").trim().slice(0, 200);
          const lang = /^[a-z]{2}(?:-[a-z]{2})?$/i.test(params.get("lang") || "") ? String(params.get("lang")).toLowerCase() : "en";
          const rating = String(params.get("rating") || "safe,suggestive").slice(0, 80);
          if (!anilist && !mal && !mangaupdates && !title) {
            send(response, 400, { status: "error", error: "title, anilist, mal or mangaupdates is required" });
            return true;
          }
          const found = await source.findChapters({ anilist, mal, mangaupdates, title, language: lang, rating });
          send(response, 200, {
            status: "ok", source: sourceId, mangaId: found.mangaId || null, language: found.language || lang,
            chapters: Array.isArray(found.chapters) ? found.chapters : [], trace: Array.isArray(found.trace) ? found.trace : [],
          });
          return true;
        }
        // pages
        const chapter = String(params.get("chapter") || "").trim();
        if (!chapter || chapter.length > 80) {
          send(response, 400, { status: "error", error: "chapter is required" });
          return true;
        }
        const found = await source.pagesOf({ chapter });
        send(response, 200, {
          status: "ok", source: sourceId, chapter,
          pages: Array.isArray(found.pages) ? found.pages : [], trace: Array.isArray(found.trace) ? found.trace : [],
        });
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        log(`manga_provider ${route} -> error: ${message}`);
        send(response, 502, { status: "error", error: message });
        return true;
      }
    },
  };
}
