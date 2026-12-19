# ANIME-ADULT 2 — Boxed Archive

A classic blog and archive look (layout idea: HentaiHaven): a centered 1180px box on a slightly different page tone,
main column about 70 percent, right sidebar (search, genres in two columns, numbered top rated, years archive).

Pages: `/` release posts with month ribbons and episode buttons, `/series` A to Z index (list or poster table),
`/genres`, `/genre/[name]`, `/years`, `/year/[year]`, `/search` (folding advanced form, all state in the address),
`/title/[id]`, `/title/[id]/[n]` (player stage), `/me`, `/report`, `/legal`.

Catalog: AniList anime (adult, through `src/catalog/safety.ts`, untouched) + MyAnimeList facts (API link `mal`).
Own words: `src/lib/words.ts` (15 languages). Look: `src/app/classic.css`.

Missing: streaming sources (the stage shows `t.noVideo`; `PlayerStage` takes a typed `sources` list, empty today).
The A to Z letters jump inside the 150 titles loaded on the page, because the catalog cannot filter by first letter.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites. The browser runs the catalog code (with
  `src/catalog/safety.ts` and `permitted()` unchanged) and asks `/_anilist` and `/_catalog/mal` of its own domain; the Worker
  adds the key. `/genre/[name]`, `/year/[year]`, `/title/[id]` and `/title/[id]/[unit]` are one exported page each (`_`);
  the real value comes from the address. `components/soft-links.tsx` changes the page without a page load for the menu, the
  paging, the A to Z letters and the search forms (a link to a title still loads a page).
- `npm run build`: the server program (Railway), as before.
- The data and the markup of each page are in `src/views/` (`loadX` and `XView`): both builds use the same code. Files with
  `.server.` or `.static.` are for one build only. `next.config.mjs` replaces 4 files in the static build (the sidebar loads in the
  browser once, `components/sidebar-static.tsx`).

## Missing (static build)
- The report form needs `/api/report`, which the Worker does not have yet.
