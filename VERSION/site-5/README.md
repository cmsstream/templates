# ANIME / TEMPLATE_3 — based on AniMovie

Look: https://github.com/Parthakashyap/AniMovie (MIT, commit fe920b4). Code base: ANIME/TEMPLATE_1 (Kitsune, MIT).
Both licenses: see LICENSE. Method: ../../PORTING.md ("Port method").

## The look
- `components/navbar.tsx`: a floating rounded bar with a pill menu; on phones a tab bar at the bottom of the screen.
- `components/hero-section.tsx`: a "stage": the big poster card and title over the blurred banner; small posters
  under it choose the title.
- `components/anime-card.tsx`: a "ticket" card: type pill on the poster, title, year, a full-width watch button.
- `components/home-rows.tsx`: sideways rows with arrow buttons, and a genre shelf (pill chips filter the titles).
- `app/anime/[slug]/page.tsx`: one centered column: the synopsis beside a "Watch" panel.
- `app/anime/watch/layout.tsx`: a "theater": the wide player, then the title, the episodes and related titles.

All texts come from `src/kit/text` (15 languages); colors, fonts and shapes from the style of the website.
