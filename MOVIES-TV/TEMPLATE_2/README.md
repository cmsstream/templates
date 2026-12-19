# MOVIES-TV 2: quiet cinema magazine (blueprint: MUBI)

Editorial look: wide margins, thin rules, small caps labels, large light display type (`--font-heading`), square stills, no shadows.

**Pages**: `/` (film of the day, now showing in a 7+5 / 4+4+4 / 5+7 grid, by decade strip, by country list with a still on hover or focus, series table),
`/films`, `/series` (stills grid or typographic index with hover picture), `/decade/[year]`, `/country/[code]`, `/genre/[id]` (`?kind=TV` for series genres),
`/search` (big input line; without text the filters are words in a sentence, a GET form), `/title/[id]` (credits column, intro, stills lightbox, cast, episodes, three similar stills),
`/title/[id]/watch` (letterboxed stage, `WatchStage` with a typed `sources` prop, empty today), `/me`, `/report`, `/legal`.

**Catalog**: TMDB (lists, details, seasons, genres) with OMDb ratings. API links needed: `tmdb`, `omdb`.
One small route: `/api/mag?country=FR` gives one still for the country list.

**Missing**: no video source (stage shows an honest "no source yet"). The film of the day has no director in the lists, so the director comes from one `details` call.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code and asks `/_catalog/tmdb/...` of its own domain; the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key.
  `/title/[id]`, `/title/[id]/watch`, `/genre/[id]`, `/decade/[year]` and `/country/[code]` are one page each (value `_`);
  the browser reads the real value from the address (`useRouteValue` in `components/static-pages.tsx`).
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 4 files in the static build.
- The still of the country list (`/api/mag` on the server) comes from the catalog in the browser (`lib/load-mag-static.ts`).
- The film of the day uses the same rule in both builds (`dayNumber()`, the day in UTC).
- Static build: the report form needs `/api/report`, which the Worker does not have yet (the same as the Anime templates).

