# ANIME / TEMPLATE_4 — based on ani-fire

Look: https://github.com/Zeddxx/ani-fire (MIT, commit 77df528). Code base: ANIME/TEMPLATE_1 (Kitsune, MIT).
Both licenses: see LICENSE. Method: ../../PORTING.md ("Port method").

## The look ("broadcast")
- `components/navbar.tsx`: an icon rail at the left on wide screens; a top bar and a full-screen menu on phones.
- `components/hero-section.tsx`: the spotlight hero: rank label, text at the bottom left, a segmented progress bar.
- `components/home-blocks.tsx`: the ranked strip (vertical title + rank), 16:9 episode tiles, short lists.
- `components/anime-card.tsx`: no box: the poster with a brand line, the title and details on the page.
- `app/anime/[slug]/page.tsx`: two columns: the sticky poster with the actions, then the information.
- `app/anime/watch/layout.tsx`: the player on a dark band, then the information and the episodes.

All texts come from `src/kit/text` (15 languages); colors, fonts and shapes from the style of the website.
