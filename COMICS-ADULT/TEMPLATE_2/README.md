# Comics Adult 2: Shelf Library

A media-server library interface for comics (layout idea: Komga, open source). An 18+ website: the age check of the kit stays on,
the interface words are neutral, and `src/catalog/safety.ts` is untouched. Units are comic series, issues and publishers.

## Idea
- Permanent left drawer (a popover on phones): name or logo, home, all series, issues, the publishers as "libraries" with their pictures, my list, theme switch.
- Sticky toolbar on each page: title with a count badge, instant search (arrows, Enter, Escape), sort menu, filter drawer from the right (a GET form in a popover),
  poster size slider (kept in the browser), page size select.
- Home = dashboard shelves with sideways rows: keep reading (history of this browser), recently added series, recently updated series, recently released issues.
  A shelf with no data is left out.
- Poster cards with a corner tab (number of issues or issue number), two-line title, muted year line, hover overlay with a read button and a keyboard-reachable menu (open, save, report).
- Series page: facts table, buttons, folding description, credits by role, characters, issue grid or list with sort. Issue page: the same layout, with credits, characters, story arcs and previous/next in the toolbar.
- Reader (`?read=1`): full screen, top and bottom bars toggled by a tap in the middle, settings (layout, scale, direction, background), pages overview, keyboard help, full screen.

## Pages
`/`, `/series`, `/issues`, `/library/[publisher]` (tabs: series, recent issues), `/search`, `/title/[id]`, `/title/[id]/[unit]` (`?read=1` opens the reader), `/me`, `/report`, `/legal`, not-found, error, loading.
Extra route: `/api/library/search` (instant search).

## Catalog
Comic Vine only (API link `comicvine`, optional `metron` for pages, price and rating). Publishers are the libraries. There are no genres, scores or tags.

## Missing
- The reader has no source of page pictures yet: `Reader` takes a typed `pages: string[]` prop (empty today) and shows an honest "no source yet" state.
- No A-Z letter bar: the catalog cannot filter by first letter.
- The issues of one publisher cannot be listed by Comic Vine: the library "recent issues" tab keeps, among the latest 100 releases, those of its series.
