# Movies / TV streams — providers prototype (`kit/movie-providers.ts`)

The movie and TV templates (`MOVIES-TV/TEMPLATE_1`, `TEMPLATE_2`) show the player with no source today
(`WatchStage sources={[]}`). This module is the movie equivalent of `kit/replicas.ts` (anime): it turns a TMDB
title into playable streams, using the same pipeline as `kitsune-replica` and `@movie-web/providers`:

```
TMDB title (movie, or TV season + episode)
  └─ SourceDefinition   (provider)      vidsrc, 2embed, or your own
       ├─ direct MovieStream[]          (a provider with its own API)
       └─ embed URL(s)                  https://vidsrc.me/embed/movie/550 …
            └─ EmbedDefinition          matched by host name (or by id): vidsrc, generic
                 └─ MovieStream[]       { url, type: hls|mp4, server, headers: { Referer, Origin }, subtitles }
  └─ cleanMovieStreams()                https only, one entry per address (subtitles merged), servers numbered
  └─ signMovieStreams()                 every URL → signed link of the video proxy Worker (/proxy?…&exp=…&sig=…)
```

## What is in the prototype

| Piece | File | Notes |
| --- | --- | --- |
| Question / stream types, `movieStreams()`, `cleanMovieStreams()` | `kit/movie-providers.ts` | Pure `fetch`, no browser, no dependency. `trace` tells which source and extractor answered or failed |
| Sources | `vidsrcSource` (rank 90), `twoEmbedSource` (rank 60) | `vidsrcSource` uses the IMDb ID when given, else the TMDB ID; `twoEmbedSource` uses the TMDB ID |
| Embed extractors | `vidsrcEmbed` (file:`//base64…` → HLS, Referer/Origin `https://vidsrc.stream`), `genericEmbed` (`*`, first `.m3u8`/`.mp4` URL in the HTML/JSON) | `vidsrcEmbed` is the pattern of `@movie-web/providers`' `vidsrc` embed (base64 with `/@#@/…==` noise) |
| Video proxy links | `proxyQuery()`, `signMovieStreams()` | Same format as the CMS video proxy Worker (`CMS/core/proxy_worker.js`) and `kit/replicas.ts` `proxied()`: `/proxy?url=&referer=&headers=&playlist_key=&exp=&sig=`, `sig = HMAC-SHA256(PROXY_KEY, "/proxy?" + query)` base64url |
| Tests | `kit-tests/movie-providers.test.mjs` | 9 tests, no network: the embed pages are fakes. Run in `TEMPLATES`: `node --test kit-tests/ worker-tests/` |

```ts
import { movieStreams, signMovieStreams } from "@/kit/movie-providers";
import { createHmac } from "node:crypto";

const answer = await movieStreams({ kind: "tv", tmdbId: 1396, imdbId: "tt0903747", season: 2, episode: 5 });
// answer.streams: [{ url, type: "hls", server: "VidSrc", headers: { Referer, Origin }, … }]
// answer.trace:   which source / embed worked, which one failed and why

const signed = await signMovieStreams(answer.streams, {
  origin: "https://cms-proxy-12.sub.example.workers.dev", // the video proxy Worker of the website
  sign: (text) => createHmac("sha256", proxyKey).update(text).digest("base64url"),
});
```

## How it maps to `@movie-web/providers` (the reference)

| `@movie-web/providers` | Here |
| --- | --- |
| `Sourcerer` (`scrapeMovie`, `scrapeShow`) → `{ embeds, stream }` | `SourceDefinition.scrape(question)` → `{ embeds, streams }` |
| `Embed` (`scrape(url)`) → `{ stream: Stream[] }` | `EmbedDefinition.scrape(url, ctx, server)` → `MovieStream[]` |
| `makeProviders().stream(media)` (rank, flags, embeds matched by URL) | `movieStreams(question)` (rank, host match, `trace`) |
| `Stream` `{ type: hls|file, playlist, headers, captions }` | `MovieStream` `{ type: "hls"|"mp4", url, headers, subtitles }` (the shape the CMS Worker proxy reads) |
| `proxiedFetcher` (CORS proxy) | `ctx.fetch` (a proxy can be given with `options.fetch` / `options.headers`) |

The extractors of `@movie-web/providers` (`src/providers/embeds/*`, `src/providers/sources/*`) can be ported one by one
into `EmbedDefinition` / `SourceDefinition`; `x8rr/movies` and `WebStreamr` have more (VixSrc, VidLink, Videasy,
VideZr, …) and the same source → embed → stream flow.

## What is left to plug it into the templates (next steps)

1. **Question from the page**: `MOVIES-TV` titles are `catalog: "tmdb"` with `catalogId` like `movie-550` or
   `tv-1396` (see `src/catalog/tmdb.ts`). Split it into `kind` + `tmdbId`; the IMDb ID can be added with TMDB
   `external_ids` (already allowed by the `tmdb` catalog rule in `worker/src/keyed.ts`: `append_to_response`).
   TV episodes are the `units` of the season (`unit.number`).
2. **A route that asks the providers** (server build: `src/app/api/watch/.../route.server.ts` like the anime
   template's `api/watch/[id]/[number]`; static build: the CMS video proxy Worker asks the finder — see
   `CMS/core/proxy_worker.js` `/watch/{anilistId}/{number}`; a movie route would be
   `/watch/movie/{tmdbId}` and `/watch/tv/{tmdbId}/{season}/{episode}`).
3. **Sign the streams with the video proxy Worker** (`signMovieStreams` with `PROXY_KEY`), so the browser plays
   `/proxy?…&sig=…`: the Worker sends `Referer`/`Origin`, rewrites the `.m3u8` (segments, keys, subtitles) and
   retries without Referer when the CDN refuses it. No change is needed in `proxy_worker.js` for this — the `/proxy`
   route is generic.
4. **Player**: `WatchStage` (`src/components/watch-stage.tsx`) takes `{ url, label }[]` and uses `<video>` today; add
   `hls.js` for `.m3u8` (like the anime player) and a server list from `streams` (server, quality).
5. **Health**: validate the first segment before returning a stream (the player falling through to the next server,
   like `x8rr/movies`), cache answers in memory/Redis for a few minutes (stream URLs are short-lived and IP-bound).

## Cautions

- These embed sites are third-party, unlicensed sources: they move domains, add Cloudflare/DRM/tokens and break
  often. Use the prototype only where you are allowed to (own/licensed sources, or a test you are authorised to run).
  The same `SourceDefinition`/`EmbedDefinition` works for a licensed provider API.
- The pages run no JavaScript here: the extractors read HTML/JSON only (like `kitsune-replica`'s extractors). If a
  source needs JS execution or DRM, it is out of scope (do not run untrusted player JS on the server: `node:vm` is
  not a sandbox — see the warning in `x8rr/movies`).
- The defaults (`VIDSRC_BASE`, `TWOEMBED_BASE`) are constants at the top of the module: change them there when the
  mirrors change, as `kitsune-replica`'s providers do.
