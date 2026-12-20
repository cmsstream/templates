# ADULT 2 — plain text-link, one-grid adult video interface

Idea: a utilitarian, extremely dense 18+ video index in the layout of XVideos (not its brand, name or art). One slim header,
a block of text tag links, and ONE continuous grid of small thumbnails with numbered pages. No hero, no carousel, no sections.
Duration is plain text under the picture, not a badge.

Pages: `/` (newest, paged), `/search` (all state in the address, GET form; sort / tag dropdown words, related searches),
`/tags` (A–Z columns with letter anchors), `/channels`, `/performers` (letter bar, dense name lists), `/channel/[id]`,
`/performer/[id]`, `/title/[id]` (title, chips, player stage, actions, related grid), `/title/[id]/watch` (redirects to the title),
`/me` (favorites + history, same grid), `/report`, `/legal`, not-found, error, loading.

Catalog: AdultEmbed (videos, studios = channels, performers, tags) and PornAPI (videos), mixed in `src/catalog/index.ts`. API links needed: `adultembed`, `pornapi`.
There are no views, uploader or comments: the channel replaces the uploader; the rating shows only when the catalog gives a score.
Only the sorts of `facets()` are shown (newest, popular, updated, longest, shortest, oldest).

Left drawer (phones, tablets) and narrow permanent sidebar from 1280px: sort, channels, performers, tags by group, my list, light/dark.
Words: `src/lib/words.ts` (15 languages) on top of `kit/text.ts`. Look: `src/app/xv.css`, only kit variables.

Player: the player of the source in a frame (`PlayerStage`); never cover it. Missing: search suggestions; no download action
(the catalog has none).

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code and asks `/_catalog/adultembed/...` and `/_catalog/pornapi/...` of its own domain; the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key and
  also keeps the safety rules (`src/catalog/safety.ts`, `permitted()`), which run in the browser too. The age gate and the frame
  (header, drawer) and the age gate show at once; the tag strip and the names fill in when the catalog answers. The strip sits in a stable
  `display: contents` element, because the gate makes only the children of `<body>` that exist at that moment inert.
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/` (the frame in `views/shell.tsx`): the two builds use the same code. Files with
  `.server.` or `.static.` are for one build only. `next.config.mjs` replaces 3 files in the static build.
- `/title/[id]/watch`: the server build sends a permanent redirect; the static build has a small client page that does `router.replace`.
- Links stay plain `<a>` (as before): each link loads the page again; the settings and the catalog answers are kept by the browser.

## Missing (static build)
- The report form needs `/api/report`, which the Worker does not have yet (known and accepted).
