# Manga Adult 2 — Gallery Table

The idea: a classic gallery database made modern. Small type (13px), thin borders, a boxed center (80rem) and a table as the
main element. Blueprint for the layout: the gallery index of E-Hentai (structure only, no brand or artwork).

## Pages
`/` front page (index + two short lists) · `/search` · `/popular` · `/newest` · `/tags` · `/random` (redirect) ·
`/title/[id]` (three-column box, tag table by group, facts, paged chapter table, related) · `/title/[id]/[unit]` (reader stage) ·
`/me` · `/report` · `/legal` · not-found, error, loading.

## Look
- One line of text links with thin rules; the search box is a framed panel. Kind and country are on/off switches (own hue per
  switch, made from the brand color with `oklch(from …)`); the catalog takes one value per query, so the rule is "one on, or all on".
- Advanced options (score, years, status, genres, tags include/exclude with suggestions) unfold from a link.
- Four display modes (`?mode=`, saved in the cookie `eh-view`): minimal, compact (cover preview on hover/focus), extended, thumbnail.
- Zebra rows, sticky table head, on phones rows become two-line items.

## Catalog
AniList manga (adult only), chapters from MangaDex when the API link `mangadex` exists. `src/catalog/**` is unchanged,
including `safety.ts`. API link needed: `mangadex` (optional, for chapter lists); `mal` (optional, for the MAL score fact).

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code (`src/catalog/**`, with `safety.ts` and the fixed `notTags` as they are): it asks AniList through `/_anilist` of its
  own domain and MAL and MangaDex through `/_catalog/<format>/...`; the Worker adds the key (`TEMPLATES/worker/src/keyed.ts`).
- `npm run build`: the server program (Railway), as before.
- The data and the body of each page are in `src/views/`: the two builds use the same code. `views/gallery.tsx` is the gallery of the
  four list pages (`loadGallery` + `GalleryView`). Files with `.server.` or `.static.` are for one build only. `next.config.mjs`
  replaces 3 files in the static build.
- Static build: `/random` is a page (`random/page.static.tsx`) that makes the same choice as the route and changes the address.
  The display mode cookie `eh-view` is read from `document.cookie`; the address wins over the cookie. The search box and the
  jump-to-page form change the address without a page load (`useSoftForms`). The age gate is the same (cookie `adult`).

## Missing
The reader has no pages yet: `ReaderStage` takes a `pages` prop (empty today) and shows an honest empty state.
Tag tokens need JavaScript (the rest of the search form works without it).
- Static build: the report form needs `/api/report`, which the Worker does not have yet (the same as the other templates).

## API link `cms_manga_api`

This template now takes its titles, chapters and page pictures from the API link `cms_manga_api`, not from AniList, MangaDex
or MyAnimeList (that code runs only in a server build without this link). See `MANGA-MANHWA-WEBSTOON/CMS_MANGA_API.md`.
