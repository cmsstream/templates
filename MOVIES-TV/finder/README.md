# Movie finder (`MOVIES-TV/finder`)

The movie/TV equivalent of `kitsune_replica` for the anime templates: a small HTTP server that turns a TMDB title
into playable streams with `kit/movie-providers.ts` (VixSrc, VidRock, VidPrime).

```
Video proxy Worker of the website   (CMS/core/proxy_worker.js, created by the CMS at Save and publish)
  └─ GET {REPLICA_URL}/watch/movie/{tmdbId}?imdb=…                  Authorization: Bearer {REPLICA_KEY}
     GET {REPLICA_URL}/watch/tv/{tmdbId}/{season}/{episode}?imdb=…
        └─ this finder → movieStreams() → { status, streams: [{ url, type, server, quality, language, headers, subtitles, origin }], trace }
  └─ signs every stream URL with PROXY_KEY: /proxy?url=&referer=&headers=&exp=&sig=… → the browser plays them
```

## Run it

Docker (build context = the `TEMPLATES` folder):

```bash
docker build -f MOVIES-TV/finder/Dockerfile -t movie-finder .
docker run -d --name movie-finder -p 8791:8791 -e FINDER_KEY="$(openssl rand -hex 24)" movie-finder
```

Railway: new service from the `cmsstream/templates` repository — Dockerfile `MOVIES-TV/finder/Dockerfile`
(if the root directory is `MOVIES-TV/finder`, change the two COPY lines to the repository paths), variable
`FINDER_KEY=<long random>`, `PORT` is given by Railway. Any small VPS works too (the image is node:22-alpine, ~130 MB).

Without Docker: bundle the providers with esbuild and run with Node 22:

```bash
cd TEMPLATES
npx --yes esbuild@0.25.0 kit/movie-providers.ts --bundle --format=esm --platform=node --outfile=MOVIES-TV/finder/providers.mjs
FINDER_KEY=dev-key PORT=8791 node MOVIES-TV/finder/server.mjs
```

## Endpoints (`Authorization: Bearer $FINDER_KEY` on all but /health)

| Request | Answer |
| --- | --- |
| `GET /health` | `{ "ok": true }` |
| `GET /watch/movie/{tmdbId}` (`?imdb=tt…` optional) | `{ status, streams: [...], trace: [...] }` |
| `GET /watch/tv/{tmdbId}/{season}/{episode}` (`?imdb=tt…` optional) | same |

```bash
curl -H "Authorization: Bearer dev-key" "http://127.0.0.1:8791/watch/movie/550"
curl -H "Authorization: Bearer dev-key" "http://127.0.0.1:8791/watch/tv/1396/1/1"
```

- Answers are kept `CACHE_SECONDS` (default 600) in memory; the same question at the same time is asked once.
- 400: bad `tmdbId` / `season` / `episode` / `imdb`; 403: missing or wrong key; 404: other paths; 500: `movieStreams` threw
  (the sources of `kit/movie-providers.ts` catch their own errors and give `[]` instead).
- `trace` has the provider ids only (no URLs, no keys).

## Wire it in the CMS

1. **API links** → New: format **Movie replica** (`movie_replica`), category **movies**, age group **all**,
   address = the finder address (`https://<finder-host>`), key = `FINDER_KEY` of the finder.
2. Website (MOVIES-TV template, `template.json` `"replicas": ["movie_replica"]`): tick **Publish without a server**
   (the key stays in the video proxy Worker, never in the browser), select the Cloudflare account, **Save and publish**.
   The CMS deploys `cms-proxy-{pk}` with `REPLICA_URL`, `REPLICA_KEY`, `PROXY_KEY`, `SITE_HOST`; the worker version is
   the hash of `proxy_worker.js`, so a changed worker redeploys by itself at the next Save and publish.
3. The watch page asks `{proxy_worker}/watch/movie/{tmdbId}` or `/watch/tv/{tmdbId}/{season}/{episode}` (the browser sends
   its Origin; the Worker refuses other sites) and plays the signed `/proxy` links (HLS through hls.js).

## Notes

- The sources' tokens expire; the finder's cache (10 min) is shorter than their usual life (hours) and a stale answer is
  replaced as soon as it expires. Raise `CACHE_SECONDS` only if the streams stay valid.
- Some stream hosts IP-lock: the Worker `/proxy` fetches from Cloudflare's addresses, the finder resolved the streams
  from its own. A refused host fails in `/proxy`; the player tries the next server of the list (VixSrc, VidRock ×5,
  VidPrime ×2–3 are returned for the same title).
- Keys and hosts of the sources live at the top of `kit/movie-providers.ts` (see `MOVIES-TV/MOVIE_STREAMS.md`).
