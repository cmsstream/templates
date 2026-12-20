# Manga 18+ 1: Cover Wall

Blueprint layout: nhentai (a minimal wall of covers with tag search). Only the structure is copied; the words and pictures are neutral.

**Idea.** One thin bar (logo, search field, links: random, tags, my list, light/dark). Every list is a wall of covers, 2 per row on a phone, 5 from 1024 px.
The caption is a plate on the bottom of the cover: one line, and on hover or focus it opens upward with the full title and the country code.
Cards have no score and no icons.

**Pages.** `/` (popular now + new uploads), `/search` (all state in the address), `/tags` (A-Z or by group), `/random`, `/info` (search help),
`/title/[id]`, `/title/[id]/[unit]` (reader), `/me`, `/report`, `/legal`, not-found, error, loading.

**Search language** (`src/lib/query-language.ts`, pure, tested by a script outside this folder): words, `tag:"name"`, `-tag:"name"`, `genre:name`,
`-genre:name`, `country:kr`, `status:finished`, `year:2020` (or `2018-2020`), `sort:popular|recent|top`. Parts that are not understood are shown
crossed out and ignored. Several tag or genre parts match titles that have any of them (the catalog works this way).

**Catalog.** AniList manga, adult only, through `src/catalog` (safety rules untouched). Chapters of MangaDex when the API link `mangadex` exists.

**Missing.**
- The reader has no pages yet: `ReaderStage` takes a typed `pages` prop (empty today) and shows an honest message.
- No "last page" button in the pager: the catalog does not tell the number of pages.
- Artists are not links (the catalog cannot search by person). History can only be cleared as a whole (`lib/history.ts` has no remove).

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code. AniList goes through `/_anilist` of its own domain (`ANILIST_TEST_URL` is set only in this build), MangaDex (the only API link of this template) through
  `/_catalog/<format>`; the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key. `safety.ts`, `permitted()` and the fixed `notTags`
  of `catalog/anilist.ts` are the same files in both builds. The age check is the kit one (`SiteShell`).
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 3 files in the static build.
- `/random` is a route (a 307) on the server. In the static build `RandomStatic` (`components/static-pages.tsx`) makes the same choice
  in the browser and calls `router.replace`. `/title/[id]` and `/title/[id]/[unit]` are one page each; the ID and the chapter come from the address.
- Static build: the report form needs `/api/report`, which the Worker does not have yet (the same as the Anime templates).

## API link `cms_manga_api`

This template now takes its titles, chapters and page pictures from the API link `cms_manga_api`, not from AniList, MangaDex
or MyAnimeList (that code runs only in a server build without this link). See `MANGA-MANHWA-WEBSTOON/CMS_MANGA_API.md`.
