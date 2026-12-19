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

## Missing
The reader has no pages yet: `ReaderStage` takes a `pages` prop (empty today) and shows an honest empty state.
Tag tokens need JavaScript (the rest of the search form works without it).
