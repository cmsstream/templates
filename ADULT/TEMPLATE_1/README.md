# ADULT 1: dark, sectioned video site (blueprint: Pornhub)

An 18+ video site with neutral words and abstract placeholder pictures. Dark first, high density, strong thumbnails.
It works with all 20 styles of the CMS, light and dark, and with the visitor switch.

## The idea
- Header in three levels: logo + big search with a type selector (videos, channels, performers) + my list and light/dark;
  main menu whose items open wide panels with pictures (videos by sort, category tiles, channel logos, performer portraits);
  a thin row of tag chips that scrolls.
- Home in sections with "view more": newest, most viewed, category tiles, longest, performers, channels.
- Video cards: 16:9 picture, duration badge, two-line title, channel, then date and score. Hover zoom and a save button that
  the keyboard reaches too.
- A left filter column (sort by date or length, year, categories with their own filter field) that is a plain GET form.

## Pages
`/` · `/videos` · `/search` (tabs videos / channels / performers, related tags, result count) · `/categories` (letter index) ·
`/channels` · `/channel/[id]` · `/performers` · `/performer/[id]` · `/title/[id]` (the player stage is on this page; related
videos in the right column, more from the channel below) · `/me` · `/report` · `/legal` · not-found, error, loading.

## Catalog
AdultEmbed (API link `adultembed`, https://adultembed.com/api/docs/) and PornAPI (API link `pornapi`, https://pornapi.sbs/), mixed in `catalog/index.ts`. Uses `list`, `details`, `facets`, `channels`, `channel`, `performers`, `performer`.
Only real data: no views, no uploader, no comments. The score shows as a percent with a bar only when the catalog has one.
Sorts and filters are the ones of `facets()`: newest, popular, updated, longest, shortest, oldest; tags,
channel, performer. State is in the address.

## Words
`src/lib/words.ts` (15 languages) on top of `kit/text.ts`. Arabic uses logical classes and turned arrows.

## Two builds (ADR-002)
- `npm run build:static`: files for Cloudflare, one copy for all the websites (the CMS publishes this one). The browser runs the
  catalog code and asks `/_catalog/adultembed/...` and `/_catalog/pornapi/...` of its own domain; the Worker (`TEMPLATES/worker/src/keyed.ts`) adds the key and
  filters the answer too. `catalog/safety.ts` and `permitted()` in `catalog/adultembed.ts` run in the browser as on the server.
- The age gate (`kit/age-gate.tsx`) shows on the first visit in both builds; the page below is `inert` until the visitor accepts.
  The answer stays in the cookie `adult`.
- `npm run build`: the server program (Railway), as before.
- The body and the data of each page are in `src/views/` (and the load functions of `video-browser`, `directory`, `entity-videos`):
  the two builds use the same code. Files with `.server.` or `.static.` are for one build only. `next.config.mjs` replaces 3 files in
  the static build. `/channel/[id]`, `/performer/[id]` and `/title/[id]` are one exported page (`_`); the ID comes from the address.
- The header data (`lib/nav-load.ts`) is read on the server in the server build and in the browser in the static build
  (`components/static-site.tsx`); the markup is the same (`components/site-frame.tsx`).

## What is missing
- Search suggestions while typing (the catalog has no suggestion endpoint; the field is a plain GET form).
- The catalog has no tag pictures: category tiles use an abstract picture made from the name.
- Static build: the report form needs `/api/report`, which the Worker does not have yet (the same as the other templates).
