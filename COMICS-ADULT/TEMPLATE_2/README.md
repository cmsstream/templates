# Comics Adult 2: Shelf Library

A media-server library interface for comics (layout idea: Komga, open source). An 18+ website: the age check of the kit stays on,
the interface words are neutral, and `src/catalog/safety.ts` is untouched. Units are comic series, issues and publishers.

## Idea
- Permanent left drawer (a popover on phones): name or logo, home, all series, issues, the publishers as "libraries" with their pictures, my list, theme switch.
- Sticky toolbar on each page: title with a count badge, instant search (arrows, Enter, Escape), sort menu, filter drawer from the right (a GET form in a popover),
  poster size slider (kept in the browser), page size select.
- Home = dashboard shelves with sideways rows: keep reading (history of this browser), recently added series, recently updated series, recently released issues.
  A shelf with no data is left out.
- Poster cards with a corner tab (number of issues or issue number), two-line title, muted year line, hover overlay with a read button and a keyboard-reachable menu (open, save, report).
- Series page: facts table, buttons, folding description, credits by role, characters, issue grid or list with sort. Issue page: the same layout, with credits, characters, story arcs and previous/next in the toolbar.
- Reader (`?read=1`): full screen, top and bottom bars toggled by a tap in the middle, settings (layout, scale, direction, background), pages overview, keyboard help, full screen.

## Pages
`/`, `/series`, `/issues`, `/library/[publisher]` (tabs: series, recent issues), `/search`, `/title/[id]`, `/title/[id]/[unit]` (`?read=1` opens the reader), `/me`, `/report`, `/legal`, not-found, error, loading.
Extra route: `/api/library/search` (instant search).

## Catalog
Comic Vine only (API link `comicvine`, optional `metron` for pages, price and rating). Publishers are the libraries. There are no genres, scores or tags.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code and asks `/_catalog/comicvine/...` of its own domain; the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key.
  `src/catalog/safety.ts`, `permitted()`, `unitPermitted()` and `ADULT_PUBLISHERS` run in the browser exactly as on the server.
  The age gate shows on the first visit and the answer stays 30 days (cookie `adult`), as before.
- `npm run build`: the server program (Railway), as before.
- The data and the body of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 4 files in the static build.
- The frame of the pages: `app/(app)/layout.server.tsx` reads the publishers on the server; `layout.static.tsx` uses
  `components/static-frame.tsx`, which loads the publishers of the drawer one time in the browser.
- The instant search (`components/lib/instant-search.tsx`) uses `lib/load-search.ts` (asks `/api/library/search`); the static build
  uses `lib/load-search-static.ts` (asks the catalog directly, the same questions and limits).
- `?read=first` of a series: a redirect on the server, `router.replace` in the static build.

## Missing
- The reader has no source of page pictures yet: `Reader` takes a typed `pages: string[]` prop (empty today) and shows an honest "no source yet" state.
- No A-Z letter bar: the catalog cannot filter by first letter.
- The issues of one publisher cannot be listed by Comic Vine: the library "recent issues" tab keeps, among the latest 100 releases, those of its series.
- Static build: the report form needs `/api/report`, which the Worker does not have yet (the same as the Anime templates).
