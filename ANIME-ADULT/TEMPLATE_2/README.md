# ANIME-ADULT 2 — Boxed Archive

A classic blog and archive look (layout idea: HentaiHaven): a centered 1180px box on a slightly different page tone,
main column about 70 percent, right sidebar (search, genres in two columns, numbered top rated, years archive).

Pages: `/` release posts with month ribbons and episode buttons, `/series` A to Z index (list or poster table),
`/genres`, `/genre/[name]`, `/years`, `/year/[year]`, `/search` (folding advanced form, all state in the address),
`/title/[id]`, `/title/[id]/[n]` (player stage), `/me`, `/report`, `/legal`.

Catalog: AniList anime (adult, through `src/catalog/safety.ts`, untouched) + MyAnimeList facts (API link `mal`).
Own words: `src/lib/words.ts` (15 languages). Look: `src/app/classic.css`.

Missing: streaming sources (the stage shows `t.noVideo`; `PlayerStage` takes a typed `sources` list, empty today).
The A to Z letters jump inside the 150 titles loaded on the page, because the catalog cannot filter by first letter.
