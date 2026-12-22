# Movies 1: immersive rows

The idea: an edge-to-edge, dark-first streaming screen in the style of the Netflix browse interface. The look comes from structure
(rows, tiles, billboard, modal), not from brand colors: all colors come from the kit theme.

## Pages
- `/` billboard (backdrop, logo or title, text, Play / More info, maturity mark only if OMDb has it), "continue" row from the history,
  Top 10 row (huge outlined numbers, trending order of the week), rows of 16:9 tiles.
- `/browse/films`, `/browse/series`: genre select in the heading, rows or grid (`?view=grid`, sort links, pages).
- `/new`: new and popular, tabs by real sorts (trending, newest, popular, top rated), vertical list of wide cards.
- `/search`: results while typing (the address changes), GET filters (kind, genre, year, country, score, sort). A text search
  disables the other filters, as the TMDB catalog ignores them. "Explore titles related to" links come from the genres of the results.
- `/title/[id]`: full page. Soft navigation to it opens the same content as a modal (`@modal/(.)title/[id]`): Back closes it, a reload shows the page.
- `/title/[id]/watch?s=1&e=2`: full-screen black player stage (`PlayerStage`, prop `sources`, empty today), episode panel, next episode.
  The ads "Below the player" are under the stage: the visitor scrolls to them, nothing covers the video.
- `/me`, `/report`, `/legal`, not-found, error, loading skeletons.

## Notes
- Hover card: a native popover (top layer), so rows never cut it. It opens after a short delay with the mouse, and with keyboard focus; no card on touch.
- The pages are in the route group `src/app/(site)` because the `@modal` slot needs its own layout (the root layout is not changed).
- `/api/movies/season` gives the episodes of a season for the season selects.

## Catalog and API links
TMDB (`tmdb`, token) and OMDb (`omdb`, key, only for the maturity mark and the other scores).

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code and asks `/_catalog/tmdb/...` of its own domain; the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key.
  `TitleDialog` (`components/static-pages.tsx`) does the work of the intercepting route.
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/`: the two builds use the same code. Files with `.server.` or `.static.` are
  for one build only. `next.config.mjs` replaces 4 files in the static build.

## Missing
- Static build: the report form needs `/api/report`, which the Worker does not have yet (the same as the Anime templates).
- No video source: the player says so (`PlayerStage` waits for `sources`).
- TMDB list answers have no runtime, so the length shows only on title pages and for items that have it.
