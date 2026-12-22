# Provider (`provider/`)

One small HTTP service for every website: it replaces the MOVIES-TV movie finder (`MOVIES-TV/finder`, `FINDER_KEY`)
and the kitsune_replica gateway (`CMS/gateway`, `REPLICA_KEY`), with one key and one container on the VPS.

```
Cloudflare video proxy Worker of the website (REPLICA_URL = provider, or provider/api for anime)
  └─ GET {provider}/movie/{tmdbId}?imdb=tt…[&direct=1]           movies   (direct: kit/movie-providers.ts)
     GET {provider}/series/{tmdbId}/{season}/{episode}[?direct=1] series   (also /tv/… and /api/… prefix)
     GET {provider}/anime/{anilistId}/{episode}?audio=sub|dub[&direct=1]   anime (direct: kitsune_replica upstream)
        → { status, kind, embeds: [{ server, url, language }], streams: [...], trace: [...] }
```

- **Embeds** (`provider/embeds.mjs`): ~27 movie/series hosts + AniSrc for anime, URL builders only — no network, instant.
  The browser tries them first in an iframe (the video never passes through the Worker or the VPS); it asks the Worker
  again with `direct=1` when all of them failed.
- **Direct streams** (only with `direct=1`, or always on the legacy routes): our extractors — `kit/movie-providers.ts`
  for movies/series (VixSrc, VidRock, VidPrime) and the kitsune_replica upstream (`KITSUNE_URL`) for anime (episode
  list → providers in batches of 3). Answers are kept `CACHE_SECONDS` (default 600) in memory; the same question at
  the same time is asked once.
- **Legacy routes** (the current Workers and the gateway keep working without a change):
  - `GET /watch/movie/{tmdbId}` and `GET /watch/tv/{tmdbId}/{season}/{episode}` → same as `/movie` / `/series` with
    `direct=1` (the movie finder contract).
  - `GET /api/...` with `Bearer PROVIDER_KEY` → forwarded to `KITSUNE_URL` (episodes, watch).
  - `GET /api/proxy?...&exp=&sig=` → signed playlist/segment links of kitsune_replica (no Bearer; the HMAC is the key),
    playlists rewritten with the same `exp` and signature per line.

## Endpoints

| Request | Answer |
| --- | --- |
| `GET /health` | `{ "ok": true }` (open) |
| `GET /movie/{tmdbId}?imdb=tt…[&direct=1]` | `{ status, kind: "movie", embeds, streams, trace }` |
| `GET /series/{tmdbId}/{season}/{episode}?imdb=tt…[&direct=1]` | `{ status, kind: "tv", embeds, streams, trace }` |
| `GET /anime/{anilistId}/{episode}?audio=sub\|dub[&direct=1]` | `{ status, kind: "anime", cmsId, audio, embeds, streams, intro, outro, trace }` |
| `GET /watch/movie/…`, `/watch/tv/…` | legacy movie finder (direct=1 by default) |
| `GET /api/…`, `/api/proxy?…&exp=&sig=` | legacy kitsune_replica gateway |

`/api/movie/…`, `/api/series/…`, `/api/anime/…` work too (when the CMS API link address ends with `/api`).
`Authorization: Bearer <PROVIDER_KEY>` is needed on all but `/health` and `/api/proxy`.
Errors: `400` bad id / imdb / audio; `403` missing or wrong key (or bad signature); `404` other paths; `405` other
methods. A direct extraction that throws on `/movie`, `/series` or `/anime` still answers `200` with the embeds and an
error line in `trace`; the legacy `/watch/…` routes answer `500` like the old finder.

## Run it

Docker (build context = the `TEMPLATES` folder):

```bash
docker build -f provider/Dockerfile -t cms-provider .
docker run -d --name provider -p 8792:8792 \
  -e PROVIDER_KEY="$(openssl rand -hex 24)" \
  -e KITSUNE_URL="http://kitsune:3000" \
  cms-provider
```

On the VPS (`vps-deploy/docker-compose.yml`), the `provider` service replaces `templates` and `kitsune-gateway`
(`kitsune` stays as its internal upstream); Caddy gives it `provider.scoplit.com`.

Without Docker:

```bash
cd TEMPLATES
npx --yes esbuild@0.25.0 kit/movie-providers.ts --bundle --format=esm --platform=node --outfile=provider/providers.mjs
PROVIDER_KEY=dev-key KITSUNE_URL=http://127.0.0.1:3000 PORT=8792 node provider/server.mjs
```

## Wire it in the CMS (no CMS change)

Keep the two existing API link formats, both with the same key:

| API link | Address | Category |
| --- | --- | --- |
| Movie replica (`movie_replica`) | `https://provider.scoplit.com` | movies |
| kitsune replica (`kitsune_replica`) | `https://provider.scoplit.com/api` | anime |

`cloudflare.replica_finder()` already accepts both formats; Save and publish redeploys the proxy Workers
(`proxy_version` hashes the address and key).

## Tests

`node --test kit-tests/provider.test.mjs` (in `TEMPLATES`; also run by the static templates workflow). The tests use a
fake `find` and a fake kitsune upstream on `127.0.0.1`; no network.
