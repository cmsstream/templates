# ANIME / TEMPLATE_5 — based on anirohi

Look: https://github.com/noelrohi/anirohi (MIT, commit 5d4a74a). Code base: ANIME/TEMPLATE_1 (Kitsune, MIT).
Both licenses: see LICENSE. Method: ../../PORTING.md ("Port method").

## The look ("type first")
- `components/navbar.tsx`: a thin bar with text links and a command palette search (Ctrl+K / Cmd+K).
- `components/hero-section.tsx`: the spotlight titles as a large text list; the pointed or focused title shows its
  poster and actions beside it. No autoplay.
- `components/home-grid.tsx`, `anime-card.tsx`: quiet labels and dense poster grids with muted titles.
- `app/anime/[slug]/page.tsx`: no banner; the text on the left, the poster on the right.
- `app/anime/watch/layout.tsx`: the title line above the player, in a narrow centered column.

All texts come from `src/kit/text` (15 languages); colors, fonts and shapes from the style of the website.
