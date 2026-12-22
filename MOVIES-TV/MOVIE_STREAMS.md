# Movies / TV streams — providers prototype (`provider/movie_finder/providers.ts`)

The movie and TV templates (`MOVIES-TV/TEMPLATE_1`, `TEMPLATE_2`) play their streams through the video proxy Worker
and the Movie replica finder (`provider/movie_finder/`), wired like the anime templates' `anime_replica` chain. This module
is the movie equivalent of `kit/replicas.ts` (anime): it turns a TMDB title into playable streams, using the same
pipeline as `kitsune-replica` and `@movie-web/providers`:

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
| Question / stream types, `movieStreams()`, `cleanMovieStreams()` | `provider/movie_finder/providers.ts` | Pure `fetch` (WebCrypto for AES), no browser. Sources run **in parallel**, each cut at `providerTimeoutMs` (14 s). `trace` tells which source/extractor answered or failed |
| Working sources (default `MOVIE_SOURCES`) | `vixsrcSource` (rank 100), `vidrockSource` (90), `vidprimeSource` (80) | Ported from `x8rr/movies`, shapes checked live on 2026-12-20: TMDB 550 (movie) and 1396 S1E1 (TV) → 9 / 8 streams, every returned playlist answered `200 #EXTM3U` |
| Legacy sources + embed extractors (`LEGACY_SOURCES`) | `vidsrcSource`, `twoEmbedSource`, `vidsrcEmbed` (`file:"//base64"` pattern of `@movie-web/providers`), `genericEmbed` (`*`, first `.m3u8`/`.mp4` in the page) | Their pages changed; kept as the reference for porting. Give them with `movieStreams(q, { sources: LEGACY_SOURCES })` |
| Video proxy links | `proxyQuery()`, `signMovieStreams()` | Same format as the CMS video proxy Worker (`CMS/core/proxy_worker.js`) and `kit/replicas.ts` `proxied()`: `/proxy?url=&referer=&headers=&playlist_key=&exp=&sig=`, `sig = HMAC-SHA256(PROXY_KEY, "/proxy?" + query)` base64url |
| Tests | `kit-tests/movie-providers.test.mjs` | 16 tests, no network. Run in `TEMPLATES`: `node --test kit-tests/ worker-tests/` |

### What each working source does (and how to repair it)

| Source | Request | Notes |
| --- | --- | --- |
| **VixSrc** (`vixsrc.to`) | `GET /api/movie/{tmdb}` or `/api/tv/{tmdb}/{season}/{episode}` (Referer: the page) → `{ src }` → `GET {src}` → `token`, `expires`, `masterPlaylist.url`, `window.canPlayFHD` | Playlist URL gets `?token=&expires=&lang=en` (+`h=1` when canPlayFHD). Referer `https://vixsrc.to/`, Origin `https://vixsrc.to`. HLS only |
| **VidRock** (`vidrock.net`) | `GET /api/movie/{tmdb}` or `/api/tv/{tmdb}/{season}/{episode}` → `{ name: { url, language, type } }` | `url` is **AES-256-GCM base64url** (12-byte IV + ciphertext + tag), decrypted with `VIDROCK_KEY` (64 hex, from the player bundle — update it if streams stay empty). Some servers return a JSON quality list instead of a playlist. Referer/Origin `https://vidrock.net` |
| **VidPrime** (`vidprime.top`) | `GET /api/vidora/v1/movie/{tmdb}?source={x9pv\|w7dn\|vjej}` (or `/v1/tv/…`) with `x-player-key: VIDPRIME_KEY`, Referer: the page | `.mpd` (DASH) answers are skipped. Referer/Origin `https://vidprime.top` |

### Live check (2026-12-20, from the dev machine)

```
{kind:"movie", tmdbId:550}                      → 9 streams in 0.7 s: VixSrc ×1, VidRock ×5, VidPrime ×3
{kind:"tv", tmdbId:1396, season:1, episode:1}   → 8 streams in 1.9 s: VixSrc ×1, VidRock ×5 (2 Hindi), VidPrime ×2
all fetched playlists → 200 application/vnd.apple.mpegurl, body starts with #EXTM3U
```

Caveat seen in the community (x8rr/movies README): **some stream hosts bind their token to the client IP**. The check above
fetched from the same IP that resolved the streams. When the finder and the video proxy Worker run on different
addresses, a host that refuses the Worker's address gives a 403 in `/proxy`: the player falls through to the next
server of the list (VixSrc/VidRock/VidPrime give several), and a host proven IP-locked is removed from its source.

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
VidZee, VidNest, 2Embed, …) and the same source → embed → stream flow. The three default sources here are the
pure-HTTP ones of `x8rr/movies` that answered live without a browser or a JS sandbox (VidFast/VidLink/Hexa need a
150 MB JS/WASM VM and are not ported).

## The full chain (built)

```
Browser (MOVIES-TV watch page)
  └─ WatchPlayer (TEMPLATE_2 components/watch-player.tsx) / PlayerStage (TEMPLATE_1 components/player-stage.tsx)
       fetch `${site.proxy_workers[0]}/watch/movie/{tmdbId}`  (or /watch/tv/{tmdbId}/{season}/{episode})
         └─ VIDEO PROXY WORKER (CMS/core/proxy_worker.js: handleMovieWatch)
              asks the finder: GET {REPLICA_URL}/watch/movie/{tmdbId}   Authorization: Bearer {REPLICA_KEY}
              signs every stream URL: /proxy?url=&referer=&headers=&exp=&sig= (PROXY_KEY)
         └─ hls.js plays the signed .m3u8 through the Worker /proxy (Referer/Origin, playlist rewriting, Range for MP4)
              └─ MOVIE FINDER (provider/movie_finder/server.mjs): GET /watch/movie/{tmdbId} → movieStreams()
                   → VixSrc + VidRock + VidPrime → streams [{ url, type, server, quality, language, headers, subtitles }]
```

- **Finder**: `provider/movie_finder/` (`server.mjs`, `Dockerfile`, `README.md`), tests `provider/tests/provider.test.mjs`
  (Bearer key, movie/tv questions, cache, errors). Dumb cache `CACHE_SECONDS` (10 min).
- **CMS**: format `movie_replica` (migration `0047_movie_replica.py`), `cloudflare.replica_finder()` accepts it (the
  proxy Worker gets `REPLICA_URL`/`REPLICA_KEY` from the Movie replica API link); `MOVIES-TV/*/template.json`:
  `"replicas": ["movie_replica"]`; test in `core/test_proxies.py`.
- **Video proxy Worker**: `/watch/movie/{tmdbId}` and `/watch/tv/{tmdbId}/{season}/{episode}` (Origin- checked like
  the anime `/watch`), `.mpd` skipped, subtitles signed; the `/proxy` route was already generic.
- **Templates**: TEMPLATE_2 `components/watch-player.tsx` (stage + servers buttons + hls.js), `WatchView` gets
  `workers` from `site.proxy_workers`; TEMPLATE_1 `components/player-stage.tsx` does the same in its overlay.

### Still open / next

1. **IMDb ID**: the templates currently ask with the TMDB ID only (`/watch/movie/550`); add `?imdb=tt…` with TMDB
   `external_ids` (`append_to_response` is allowed by the `tmdb` catalog rule) so the sources that prefer IMDb get it.
2. **Health check**: the player falls through to the next server on a fatal HLS/MP4 error; the finder does not yet
   probe the first segment before answering (the x8rr `looksLikeMedia` check) — optional, adds latency.
3. **IP-locked hosts**: if a source's CDN refuses the Worker address, the player moves to the next server of the list
   (8–9 come from 3 backends). A host proven IP-locked should be dropped from its source.
4. **Languages / subtitles**: VixSrc's playlist carries several audio tracks (hls.js shows them); our sources give
   `language` per stream, no subtitle tracks yet (the Worker already signs them when a source gives some).

## Cautions

- These embed sites are third-party, unlicensed sources: they move domains, add Cloudflare/DRM/tokens and break
  often. Use the prototype only where you are allowed to (own/licensed sources, or a test you are authorised to run).
  The same `SourceDefinition`/`EmbedDefinition` works for a licensed provider API.
- The pages run no JavaScript here: the extractors read HTML/JSON only (like `kitsune-replica`'s extractors). If a
  source needs JS execution or DRM, it is out of scope (do not run untrusted player JS on the server: `node:vm` is
  not a sandbox — see the warning in `x8rr/movies`).
- The hosts and keys (`VIXSRC_BASE`, `VIDROCK_BASE`, `VIDROCK_KEY`, `VIDPRIME_BASE`, `VIDPRIME_KEY`, `VIDSRC_BASE`,
  `TWOEMBED_BASE`) are constants at the top of the module: change them there when the mirrors or keys change, as
  `kitsune-replica`'s providers do.
