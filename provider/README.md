# Provider (`provider/`)

One service for every website, with **one module for each kind of media**. Each module has its own folder, routes,
tests and error handling: when something breaks, its folder and its `/health` entry say where.

```
provider/
  server.mjs           one HTTP server (port 8792), one PROVIDER_KEY for the video routes, MANGA_MEDIA_KEY for manga
  movie_finder/        movies + TV series
    embeds.mjs         ~27 iframe embed hosts (URL builders, no network: instant)
    index.mjs          answer(question, { direct }) → embeds + direct streams (cache)
    providers.ts       direct sources: VixSrc, VidRock, VidPrime (bundled to providers.mjs at build)
  anime_finder/        anime
    embeds.mjs         AniSrc, MegaPlay and VidNest iframe players (AniList id)
    index.mjs          answer(question, { direct }) → the embeds + the in-process anime sources
    sources/           the anime site providers + extractors (in-process, no other container, no HTTP hop)
  hentai_finder/       adult anime (Anime Adult templates)
    embeds.mjs         no third-party iframe player (the answer has direct streams only)
    index.mjs          AniList titles → the adult sources at the same time → streams (cache)
    sources/           hentaiworld (HLS+MP4), hentaihaven (HLS), hentaisea (MP4), hentaigasm (MP4)
                       each stream has version: "uncensored" | "censored" | "" (the server name shows it; uncensored first)
    http.mjs, match.mjs  wreq-js Chrome TLS client, title matching
  manga_finder/        manga pictures (cms_manga_api)
    index.mjs          /manga/image, /manga/harvest, /manga/status
    harvester.mjs      Playwright Chromium: the Cloudflare clearance cookie
    fetch.mjs          wreq-js: Chrome TLS fetch of one picture with the cookie
    cache.mjs          disk LRU (CACHE_DIR)
    state.mjs          clearance state (Redis when REDIS_URL, else state.json)
  shared/redis.mjs     tiny Redis client (REDIS_URL) shared by anime cache and manga state
  tests/               node --test provider/tests/*.test.mjs (no network, no browser)
```

## Routes

`GET /health` (open): `{ ok: true, modules: { movie_finder: "ok", anime_finder: "ok", hentai_finder: "ok", manga_finder: "ok" } }`.

Video routes — `Authorization: Bearer <PROVIDER_KEY>`:

| Request | Answer |
| --- | --- |
| `GET /movie/{tmdbId}?imdb=tt…[&direct=1]` | `{ status, kind: "movie", embeds: [{ server, url, language }], streams, trace }` |
| `GET /series/{tmdbId}/{season}/{episode}?imdb=tt…[&direct=1]` | `{ status, kind: "tv", embeds, streams, trace }` (`/tv/…` and `/api/…` prefix work too) |
| `GET /anime/{anilistId}/{episode}?audio=sub\|dub[&direct=1]` | `{ status, kind: "anime", cmsId, audio, embeds, streams, intro, outro, trace }` |
| `GET /anime/{anilistId}/episodes` | `{ status, kind: "anime", cmsId, episodes: [1, 2, …], trace }`: the episode numbers of the sources when AniList and MyAnimeList have no count |
| `GET /anime-adult/{anilistId}/{episode}[&direct=1]` | `{ status, kind: "anime_adult", cmsId, embeds: [], streams, trace }` (`/hentai/…` and `/api/…` too) |
| `GET /anime-adult/{anilistId}/{episode}?direct=0` | the same shape with the `embeds` of `movie_finder` for the TMDB title of the same name and year (season 1), or none |
| `GET /anime-adult/{anilistId}/episodes` | `{ status, kind: "anime_adult", cmsId, episodes: [1, 2, …], trace }`: the episode numbers of the sources when AniList has `episodes: null` |

- **Embeds** are local URL builders: instant, no network. The browser tries them first (iframe) and asks the same route
  with `direct=1` only when all of them failed.
- **Anime embeds**: the anime servers first, then the servers of `movie_finder` for the TMDB title of the same name and year
  (season 1 or a film, `TMDB_KEY`). Our direct streams stay last.
- **Direct streams** (the finder side) run only with `direct=1`: signed `/proxy` links through the Cloudflare Worker.
  Answers are kept `CACHE_SECONDS` (default 600) in memory. A failing extractor still answers `200` with the embeds
  and an error line in `trace`.

Manga routes — `X-Media-Key: <MANGA_MEDIA_KEY>` (the CMS `public_manga_image` relay sends it):

| Request | Answer |
| --- | --- |
| `GET /manga/image?path=/chapters/…` | the picture bytes (`X-Media-Cache: HIT\|MISS`), disk cache first, else fetched with the clearance cookie |
| `POST /manga/harvest` | a new clearance cookie now (headless Chromium, ~5–20 s) |
| `GET /manga/status` | the state of the cookie and of the cache |

Errors: `400` bad id/imdb; `403` wrong/missing key; `404` unknown path; `405` wrong method; `422` missing `path`;
`502` the API refused / harvest failed (with `{ detail }`).

## Environment

| Variable | Default | What |
| --- | --- | --- |
| `PROVIDER_KEY` | — (required) | Bearer of the video routes = Secret key of the `anime_replica` / `movie_replica` API links in the CMS |
| `MANGA_MEDIA_KEY` | `PROVIDER_KEY` | `X-Media-Key` of the manga routes = `MANGA_MEDIA_KEY` of the CMS |
| `MANGA_API_BASE` | `https://mangadot.net` | the manga API |
| `CACHE_DIR` / `CACHE_MAX_MB` | `/data/cache` / `8000` | disk cache of the manga pictures (and `state.json`) |
| `COOKIE_MAX_AGE` / `HARVEST_COOLDOWN` | `1500` s / `8` s | clearance lifetime / pause after a failed harvest |
| `MANGA_PROXY` | – | optional residential proxy for the browser and the fetcher |
| `TMDB_KEY` | – | TMDB token (the one of the TMDB API link in the CMS): the movie servers of the anime and adult anime titles; without it there are none |
| `HENTAI_PROVIDER_TIMEOUT_MS` | `14000` | time limit of each adult anime source (then it is a trace line) |
| `REDIS_URL` | — | optional: keeps the anime cache and the manga clearance state across restarts |
| `PORT` | `8792` | listen port |

## Run it

Docker (build context = the `TEMPLATES` folder; image ~1.5–2 GB: Node + Chromium):

```bash
docker build -f provider/Dockerfile -t cms-provider .
docker run -d --name provider -p 8792:8792 \
  -e PROVIDER_KEY="$(openssl rand -hex 24)" -e MANGA_MEDIA_KEY="$(openssl rand -hex 24)" \
  -v provider-data:/data cms-provider
```

On the VPS (`vps-deploy/`): `docker-compose.yml` runs **caddy + cms + provider** only, `Caddyfile` serves
`cms.scoplit.com` and `provider.scoplit.com`, `env/provider.env` holds the keys. The CMS `env/cms.env` has
`MANGA_MEDIA_URL=http://provider:8792/manga` and the same `MANGA_MEDIA_KEY`.

Without Docker:

```bash
cd TEMPLATES
npm --prefix provider install
npx --yes esbuild@0.25.0 provider/movie_finder/providers.ts --bundle --format=esm --platform=node --outfile=provider/movie_finder/providers.mjs
PROVIDER_KEY=dev-key MANGA_MEDIA_KEY=dev-media PORT=8792 node provider/server.mjs
```

## CMS wiring (no CMS code change)

| API link | Format | Address | Category |
| --- | --- | --- | --- |
| Movie replica | `movie_replica` | `https://provider.scoplit.com` | movies |
| Anime replica | `anime_replica` | `https://provider.scoplit.com/api` | anime |

Both use the same key (`PROVIDER_KEY`). `cloudflare.replica_finder()` accepts both formats; Save and publish deploys
the proxy Workers with `REPLICA_URL` / `REPLICA_KEY`. Manga: `MANGA_MEDIA_URL=http://provider:8792/manga` in the CMS.

## Tests

`node --test provider/tests/*.test.mjs` (in `TEMPLATES`; also run by the static templates workflow):

- `provider.test.mjs` — embed registry, `/health`, movie/series/anime routes, in-process anime sources load, cache, errors
- `movie_providers.test.mjs` — the direct movie sources and the signed Worker links (16 tests, no network)
- `manga_finder.test.mjs` — key, paths, disk cache, challenge → harvest → retry, cooldown, harvest/status routes
