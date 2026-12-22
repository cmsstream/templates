# ANIME-ADULT 2 — Boxed Archive

A classic blog and archive look (layout idea: HentaiHaven): a centered box (100rem at most) on a slightly different page tone,
a gallery of big clean covers (`.cb-gallery` in `src/app/classic.css`, nothing on the pictures), right sidebar (search, genres in two columns, numbered top rated, years archive).

Pages: `/` gallery of releases with the first episode buttons, `/series` A to Z index (covers, or a list),
`/genres`, `/genre/[name]`, `/years`, `/year/[year]`, `/search` (folding advanced form, all state in the address),
`/title/[id]`, `/title/[id]/[n]` (player stage), `/me`, `/report`, `/legal`.

Catalog: AniList anime (adult, through `src/catalog/safety.ts`, untouched) + MyAnimeList facts (API link `mal`).
Own words: `src/lib/words.ts` (15 languages). Look: `src/app/classic.css`.

Videos: `PlayerStage` plays the episode through the video proxy Worker of the website (CMS → PROXY): the Play gate and
the video ad (`video_start`) first, then the direct streams of the provider (`/anime-adult/{anilistId}/{episode}`): HLS
through hls.js and MP4 through the `<video>` element. The bar holds one "Server" button with the flags. Sources that
state the version return it (`uncensored` / `censored`; the server name shows it); when both versions exist the bar shows
a Version switch (All / Uncensored / Censored), defaulting to Uncensored, and unspecified sources stay available.
When AniList has no episode count (`episodes: null`), the catalog asks the proxy Worker `/episodes/anime-adult/{anilistId}`
(the provider's sources) for the episode numbers, so the title still gets its episode list and watch pages.
`template.json` lists `"replicas": ["anime_adult_replica"]`: add an API link of that format (category Anime Adult, 18+)
with the provider address and key, select it on the website, then Save and publish deploys the Worker with the key.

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
