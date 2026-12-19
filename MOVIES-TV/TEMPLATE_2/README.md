# MOVIES-TV 2: quiet cinema magazine (blueprint: MUBI)

Editorial look: wide margins, thin rules, small caps labels, large light display type (`--font-heading`), square stills, no shadows.

**Pages**: `/` (film of the day, now showing in a 7+5 / 4+4+4 / 5+7 grid, by decade strip, by country list with a still on hover or focus, series table),
`/films`, `/series` (stills grid or typographic index with hover picture), `/decade/[year]`, `/country/[code]`, `/genre/[id]` (`?kind=TV` for series genres),
`/search` (big input line; without text the filters are words in a sentence, a GET form), `/title/[id]` (credits column, intro, stills lightbox, cast, episodes, three similar stills),
`/title/[id]/watch` (letterboxed stage, `WatchStage` with a typed `sources` prop, empty today), `/me`, `/report`, `/legal`.

**Catalog**: TMDB (lists, details, seasons, genres) with OMDb ratings. API links needed: `tmdb`, `omdb`.
One small route: `/api/mag?country=FR` gives one still for the country list.

**Missing**: no video source (stage shows an honest "no source yet"). The film of the day has no director in the lists, so the director comes from one `details` call.
