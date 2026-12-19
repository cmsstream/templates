# Manga 1 (Open Page)

Friendly, big-picture, tab-based manga / manhwa / webtoon template. Layout idea from WEBTOON (structure only, no brand).

## Pages
- `/` banner carousel, "new and trending" ranking next to "by genre" ranking with genre chips, square-cover rows.
- `/daily` the catalog has no weekday, so the tabs are status (ongoing, completed, hiatus) and origin (Japan, Korea, China, Taiwan) with sort.
- `/genres` scrolling genre tab bar, 6-column square grid, sort links.
- `/search` GET form (works without JavaScript), suggestions while typing (`/api/suggest`), compact filter bar, list of series.
- `/title/[id]` colored banner, episode list (20 per page, order switch) and sticky side card.
- `/title/[id]/[unit]` vertical reader: bar that hides on scroll, episode drawer, width setting, thumbnail strip, next-episode block.
- `/me`, `/report`, `/legal`, `not-found`, `error`, `loading`.

## Catalog
AniList manga (`list`, `details`, `facets`). Chapters come from MangaDex when the API link `mangadex` exists; else the chapter count of AniList gives numbered episodes. `mal` adds score facts.

## Missing
The reader has no picture source yet: `ReaderStage` takes a `pages: string[]` prop that is empty today and shows an honest "no pictures" state.
