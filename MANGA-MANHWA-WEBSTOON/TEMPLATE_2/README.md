# Manga 2 (Dense Database)

A dense, sidebar-based manga database, built on the structure of MangaDex (structure only: no logo, name, colors or artwork).

- Frame: collapsible left sidebar (home, library, advanced search, recently updated, recently added, random), thin top bar with the page name and a search field that opens a large result panel (Ctrl+K, also a GET form without JavaScript).
- Home: "popular new titles" slide (blurred cover, numbered arrows), "latest updates" as three columns of small rows, two rows of covers.
- `/search`: GET form, filters panel, three-state tag selector (neutral, include, exclude) grouped by tag group, views list / compact / cover grid (kept in the address). `/latest`, `/new`, `/random` (redirect to a real title).
- `/title/[id]`: blurred banner, overlapping cover, tags, status dot, statistics, side column and tabs (chapters by volume, related, recommendations).
- `/title/[id]/[unit]`: reader with a right-hand menu (chapter, page, page style, fit, direction, hide header, keyboard help). Settings stay in localStorage.
- `/me`, `/report`, `/legal`, not-found, error, loading.

Catalog: AniList manga (`list`, `details`, `facets`); chapters from MangaDex when the API link `mangadex` exists; MAL facts with the link `mal`.
Own files: `src/lib/words.ts` (15 languages), `src/app/dex.css`, `src/app/api/quick/route.ts` (search panel suggestions), `src/app/random/route.ts`.

Missing: page pictures in the reader (the stage takes a typed `pages` list, empty today). The latest-updates rows show the chapter count and start year because the catalog has no update time. This template always uses its own home page and does not render the kit `HomeSections` of the layout styles.
