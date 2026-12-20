# Manga 2 (Dense Database)

A dense, sidebar-based manga database, built on the structure of MangaDex (structure only: no logo, name, colors or artwork).

- Frame: collapsible left sidebar (home, library, advanced search, recently updated, recently added, random), thin top bar with the page name and a search field that opens a large result panel (Ctrl+K, also a GET form without JavaScript).
- Home: "popular new titles" slide (blurred cover, numbered arrows), "latest updates" as three columns of small rows, two rows of covers.
- `/search`: GET form, filters panel, three-state tag selector (neutral, include, exclude) grouped by tag group, views list / compact / cover grid (kept in the address). `/latest`, `/new`, `/random` (redirect to a real title).
- `/title/[id]`: blurred banner, overlapping cover, tags, status dot, statistics, side column and tabs (chapters by volume, related, recommendations).
- `/title/[id]/[unit]`: reader with a right-hand menu (chapter, page, page style, fit, direction, hide header, keyboard help). Settings stay in localStorage.
- `/me`, `/report`, `/legal`, not-found, error, loading.

Catalog: AniList manga (`list`, `details`, `facets`); chapters from MangaDex when the API link `mangadex` exists; MAL facts with the link `mal`.
Own files: `src/lib/words.ts` (15 languages), `src/app/dex.css`, `src/app/api/quick/route.server.ts` (search panel suggestions), `src/app/random/route.server.ts`.

Missing: page pictures in the reader (the stage takes a typed `pages` list, empty today). The latest-updates rows show the chapter count and start year because the catalog has no update time. This template always uses its own home page and does not render the kit `HomeSections` of the layout styles.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code. AniList: it asks `/_anilist` of its own domain (`ANILIST_TEST_URL` is set to this address in the static build).
  MyAnimeList and MangaDex: it asks `/_catalog/mal/...` and `/_catalog/mangadex/...`; the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key.
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 4 files in the static build (`server-only`, `kit/cms`, `kit/replicas`, `load-quick`).
- `/title/_` and `/title/_/_` are one page each for all the titles and chapters; the browser reads the real ID from the address.
- `/random` is a route in the server build; in the static build it is a page that makes the same choice in the browser and then replaces its address.
- The search panel (Ctrl+K) asks `/api/quick` in the server build and the catalog directly in the static build (`src/lib/load-quick*.ts`).
- Static build: the filter form of `/search` changes the address without a page load (the server build sends the plain GET form).

## Missing (static build)
- The report form needs `/api/report`, which the Worker does not have yet (the same as the other templates).

## API link `cms_manga_api`

This template now takes its titles, chapters and page pictures from the API link `cms_manga_api`, not from AniList, MangaDex
or MyAnimeList (that code runs only in a server build without this link). See `MANGA-MANHWA-WEBSTOON/CMS_MANGA_API.md`.
