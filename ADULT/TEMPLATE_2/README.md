# ADULT 2 — plain text-link, one-grid adult video interface

Idea: a utilitarian, extremely dense 18+ video index in the layout of XVideos (not its brand, name or art). One slim header,
a block of text tag links, and ONE continuous grid of small thumbnails with numbered pages. No hero, no carousel, no sections.
Duration is plain text under the picture, not a badge.

Pages: `/` (newest, paged), `/search` (all state in the address, GET form; sort / year / tag dropdown words, related searches),
`/tags` (A–Z columns with letter anchors), `/channels`, `/performers` (letter bar, dense name lists), `/channel/[id]`,
`/performer/[id]`, `/title/[id]` (title, chips, player stage, actions, related grid), `/title/[id]/watch` (redirects to the title),
`/me` (favorites + history, same grid), `/report`, `/legal`, not-found, error, loading.

Catalog: ThePornDB through `src/catalog` (scenes, sites = channels, performers, tags with groups). API link needed: `theporndb`.
There are no views, uploader or comments: the channel replaces the uploader; the rating shows only when the catalog gives a score.
Only the sorts of `facets()` are shown (no trending / popular).

Left drawer (phones, tablets) and narrow permanent sidebar from 1280px: sort, channels, performers, tags by group, my list, light/dark.
Words: `src/lib/words.ts` (15 languages) on top of `kit/text.ts`. Look: `src/app/xv.css`, only kit variables.

Missing: video sources (the stage `PlayerStage` takes a typed `sources` list, empty today); search suggestions; no download action
(the catalog has none).
