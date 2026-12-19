# Anime Adult 1 (Poster App)

An app-like dark interface for the adult anime catalog (layout idea from Hanime: poster wall, tag-first filter, watch page).
The words are neutral; all pictures come from the catalog.

## Pages
- `/` rows of tall poster cards (trending, newest, most popular, top rated, recently updated), genre chips on top.
- `/browse` tag-first filter (full-height dialog: tags to include, tags to exclude, genres), segmented sort, chips, poster wall, pages.
- `/search` text results with the same filters. `/tags` cards for each tag group. `/random` redirects to a real title.
- `/title/[id]` and `/title/[id]/[unit]` watch layout: player stage, episode strip, facts, tags, related series, similar titles.
- `/me` favorites and history (this browser), `/report`, `/legal`, `not-found`, `error`, `loading`.
- `src/app/api/suggest/route.ts` gives the search overlay a few suggestions.

## Catalog
AniList anime, adult only (`src/catalog`, with the safety filter), MyAnimeList facts when the `mal` API link exists.

## Missing
- No video: `Stage` (`src/components/stage.tsx`) takes a typed `sources` list that is empty today and shows "no video yet".
- No studios list page: the catalog has no list of studios, so there is none.
