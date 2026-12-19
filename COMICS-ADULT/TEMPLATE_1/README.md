# Comics Adult 1 (Paper Panels)

Blueprint: ComicFury (a community webcomic directory). Interface only: neutral words, abstract placeholder pictures.

**Idea.** A hand-made directory. Paper-like tones mixed from the kit variables, comic-panel frames (2px border, small offset
shadow), speech-bubble labels and empty states, folder tabs in the header, search at the right.

**Pages.** `/` comic page of panels (featured series, latest issues list, publishers, random pick on the server, then directory rows) ·
`/directory` and `/search` (filter form: text, publisher, sort; views detailed / banners / text; letter bar only when sorted by title,
it jumps inside the page) · `/issues` (newest issues by month) · `/publishers`, `/publisher/[id]` · `/title/[id]` (archive by year,
list or pictures with `?archive=pictures`) · `/title/[id]/[unit]` (reader: nav above and below, arrow keys, notes panel) · `/me` · `/report` · `/legal`.

**Catalog.** Comic Vine, adult publishers only (`src/catalog`, not changed). Uses `list`, `details`, `facets`, `newIssues`, `publishers`, `issue`.
Filters and sorts shown are only those of `facets()` (text, publisher, sort). No genres, scores or characters.

**API links needed.** `comicvine` (key). `metron` is optional (pages and rating of an issue).

**Missing.** The reader stage (`components/cf/stage.tsx`, prop `pages`) is empty: no source yet. No year filter: the catalog cannot filter by year.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code and asks `/_catalog/comicvine/...` of its own domain (the CMS gives this category only `comicvine`, so
  the issue page has no pages or rating, as on a server without `metron`); the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key.
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 3 files in the static build.
- The age gate and `src/catalog/safety.ts` (`permitted`, `unitPermitted`, `ADULT_PUBLISHERS`) run in the browser the same way as on the
  server. The only change in `comicvine.ts` is `btoa` in place of `Buffer` (the same result).
- The filter form of the directory (`components/cf/soft-form.tsx`) changes the address without a page load in the static build.

## Missing
- Static build: the report form needs `/api/report`, which the Worker does not have yet.
