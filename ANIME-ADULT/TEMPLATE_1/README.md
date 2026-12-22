# Anime Adult 1 (Poster App)

An app-like dark interface for the adult anime catalog (layout idea from Hanime: tag-first filter, watch page).
The covers are a gallery (`.gallery` in `src/app/app.css`): big pictures, nothing on them; title, year, episodes, score and heart are under them.
The words are neutral; all pictures come from the catalog.

## Pages
- `/` a row of very big covers (trending), then a gallery for newest, most popular, top rated and recently updated; genre chips on top.
- `/browse` tag-first filter (full-height dialog: tags to include, tags to exclude, genres), segmented sort, chips, gallery, pages.
- `/search` text results with the same filters. `/tags` cards for each tag group. `/random` redirects to a real title.
- `/title/[id]` and `/title/[id]/[unit]` watch layout: player stage, episode strip, facts, tags, related series, similar titles.
- `/me` favorites and history (this browser), `/report`, `/legal`, `not-found`, `error`, `loading`.
- `src/app/api/suggest/route.server.ts` gives the search overlay a few suggestions (the static build asks the catalog itself: `src/lib/load-suggest.ts`).

## Catalog
AniList anime, adult only (`src/catalog`, with the safety filter), MyAnimeList facts when the `mal` API link exists.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code: AniList through `/_anilist` of its own domain (`ANILIST_TEST_URL` is set only in this build) and MyAnimeList through
  `/_catalog/mal/...`; the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key.
- `npm run build`: the server program (Railway), as before.
- The data and the body of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 4 files in the static build.
- Safety: `src/catalog/safety.ts`, `permitted()` and the fixed `notTags` of `anilist.ts` are the same code in both builds, so every
  list, title, related title, suggestion, tag and random choice is filtered in the browser too. The age gate is a client component:
  the page is inert until the visitor accepts, and the answer is kept in the cookie `adult`.
- `/random`: `page.static.tsx` makes the same choice as the server page (page 1 to 6 of the popular list, 30 per page, fallback `/browse`).
- `/title/_` and `/title/_/_` serve all the titles and episodes; the values come from the address in the browser.

## Videos
- `Stage` (`src/components/stage.tsx`) plays the episode through the video proxy Worker of the website (CMS → PROXY):
  the Play gate and the video ad (`video_start`) first, then the direct streams of the provider (`/anime-adult/{anilistId}/{episode}`):
  HLS through hls.js and MP4 through the `<video>` element. One "Server" button with the flags opens the server list.
- Sources that state the version return it (`uncensored` / `censored`; the server name shows it). When both versions exist
  the player shows a Version switch (All / Uncensored / Censored), defaulting to Uncensored; unspecified sources stay available.
- When AniList has no episode count (`episodes: null`), the catalog asks the proxy Worker `/episodes/anime-adult/{anilistId}`
  (the provider's sources) for the episode numbers, so the title still gets its episode list and watch pages.
- `template.json` lists `"replicas": ["anime_adult_replica"]`: add an API link of that format (category Anime Adult, 18+)
  with the provider address and key, select it on the website, then Save and publish deploys the Worker with the key.

## Missing
- Static build: the report form needs `/api/report`, which the Worker does not have yet (the same as the Anime templates).
- No studios list page: the catalog has no list of studios, so there is none.
