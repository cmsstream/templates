# Manga 1 (Open Page)

Friendly, big-picture, tab-based manga / manhwa / webtoon template. Layout idea from WEBTOON (structure only, no brand).

## Pages
- `/` banner carousel, "new and trending" ranking next to "by genre" ranking with genre chips, square-cover rows.
- `/daily` the catalog has no weekday, so the tabs are status (ongoing, completed, hiatus) and origin (Japan, Korea, China, Taiwan) with sort.
- `/genres` scrolling genre tab bar, 6-column square grid, sort links.
- `/search` GET form (works without JavaScript), suggestions while typing (`/api/suggest`), compact filter bar, list of series.
- `/title/[id]` colored banner, episode list (20 per page, order switch) and sticky side card.
- `/title/[id]/[unit]` vertical reader: bar that hides on scroll, episode drawer, width setting, thumbnail strip, next-episode block.
- `/me`, `/report`, `/legal`, `not-found`, `error`, `loading`.

## Catalog
AniList manga (`list`, `details`, `facets`). Chapters come from MangaDex when the API link `mangadex` exists; else the chapter count of AniList gives numbered episodes. `mal` adds score facts.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code. AniList goes through `/_anilist` and MangaDex and MyAnimeList through `/_catalog/<format>/...` of its own domain;
  the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key.
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 4 files in the static build (`server-only`, `kit/cms`, `kit/replicas`, `load-suggest`).
- Search suggestions: `lib/load-suggest.ts` asks `/api/suggest` (server build); `lib/load-suggest-static.ts` asks the catalog
  (static build). Same answer, same limit (6), the old question is dropped when the visitor types on.
- The title page and the reader are one exported page each (`/title/_`, `/title/_/_`); the real IDs come from the address.
  The reader keeps the title data when only the episode changes, so the next episode needs no new request.

## Missing
- Static build: the report form needs `/api/report`, which the Worker does not have yet (the same as the Anime templates).
- The reader has no picture source yet: `ReaderStage` takes a `pages: string[]` prop that is empty today and shows an honest "no pictures" state.

## API link `cms_manga_api`

This template now takes its titles, chapters and page pictures from the API link `cms_manga_api`, not from AniList, MangaDex
or MyAnimeList (that code runs only in a server build without this link). See `MANGA-MANHWA-WEBSTOON/CMS_MANGA_API.md`.
