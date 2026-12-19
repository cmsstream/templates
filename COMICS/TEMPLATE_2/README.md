# Comics 2 — Shelf Shop

A soft, rounded comics shop (layout inspired by GlobalComix: store shelves, publisher directory, reader). Not a copy of its brand.

**Look:** sticky bar with a wide pill search (instant panel of series and publishers), rounded chips (New, A–Z, Publishers, Latest updated), a tilted cover-wall hero, covers standing on a shelf line with a soft shadow, hover/focus quick-info popover on cards.

**Pages:** `/` · `/browse` and `/search` (same layout: filter column, sort chips, grid/list, removable filter chips, pages) · `/publishers` · `/publisher/[id]` · `/title/[id]` (sticky left column, issue rows with range selector, creators, similar series) · `/title/[id]/[unit]` (reader frame, bottom toolbar, details slide-over; honest "no pages yet" state) · `/me` · `/report` · `/legal`.

**Catalog:** Comic Vine (series, issues, publishers, characters) and Metron facts of an issue (pages, price, age rating). Filters: search words, publisher, sort (`facets(site).supports`). No genres, scores or years filters.

**API links needed:** `comicvine`, `metron`.

**Own route:** `src/app/api/suggest/route.ts` (search suggestions). Words of this template: `src/lib/words.ts` (15 languages).

**Missing:** the pictures of the pages (the reader stage takes a typed `pages` prop, empty today). Publisher logos are shown where the publishers list has them, otherwise a letter mark.
