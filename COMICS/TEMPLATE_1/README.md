# COMICS 1 — Heroic Edition

A cinematic superhero comics site, laid out like the comics section of Marvel Unlimited / marvel.com (structure and flow only; no brand, logo or artwork).

**Look:** black utility strip, centered logo, sticky mega menu (new comics, series, characters, publishers) with dropdown panels, heavy uppercase condensed headings with a brand bar, full-bleed dark bands cut on the diagonal, angled buttons and tags. All colors come from the kit variables.

**Pages:** `/` (angled hero, new this week, characters band, featured series mosaic, publishers) · `/comics` (new issues by date, earlier/later pages) · `/series` (A-Z index, sort, publisher filter) · `/characters` · `/publishers` · `/publishers/[id]` · `/search` (tabs all / series / characters) · `/title/[id]` (series) · `/title/[id]/[unit]` (issue detail; `?read=1` opens the full-screen reader) · `/me` · `/report` · `/legal` · not-found, error, loading.

**Catalog:** Comic Vine (series, issues, characters, publishers) and Metron (pages, price, rating of an issue). API links: `comicvine`, `metron`. No genres, no scores. A character has no page: its card opens `/search?q=<name>`.

**Missing:** the reader has no pages yet (`ReaderStage` takes a `pages` prop, empty today). History has no remove-one function in `src/lib/history.ts`, so `/me` can only clear all. Blueprint pages of marvel.com answered 403, so the layout follows public knowledge of the site.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code and asks `/_catalog/comicvine/...` and `/_catalog/metron/...` of its own domain; the Worker
  (`TEMPLATES/worker/src/keyed.ts`) adds the keys. `/publishers/[id]`, `/title/[id]` and `/title/[id]/[unit]` are one page each
  (`_`): the real value comes from the address in the browser (`useAddress` in `components/static-pages.tsx`), and a page never
  shows the data of another address (the issue page and the reader wait for their own issue).
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 3 files in the static build.
- Static build: the report form needs `/api/report`, which the Worker does not have yet.
