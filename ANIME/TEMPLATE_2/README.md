# ANIME / TEMPLATE_2 — based on Anistream

Look: https://github.com/photonrays/Anistream (MIT, commit 97c17f7). Code base: ANIME/TEMPLATE_1 (Kitsune, MIT).
Both licenses: see LICENSE.

## How it was made
Anistream used external data services (aniwatch, consumet), Prisma accounts, NextUI and Next 14. None of that is kept. This template
is a copy of TEMPLATE_1 (AniList data, CMS video sources, the player, the server and static builds, the kit) with the
Anistream look rebuilt in Tailwind 4:

- `components/navbar.tsx`: menu button + side drawer (genres), a top bar that is clear over the hero and blurs on scroll.
- `components/hero-section.tsx`: split hero (text left on the page color, picture right), dots, slow autoplay.
- `components/home-blocks.tsx`: tabs over a card grid, the ranking with large numbers, the small detail cards.
- `components/anime-card.tsx`: poster, then a bar with chips and the title (the `.kit-card` surface of the style).
- `app/anime/watch/layout.tsx`: episodes left, player middle, related titles right; information under them.
- `app/anime/[slug]/page.tsx`: short banner, then the information block (poster, chips, "Name: value" list).

All texts come from `src/kit/text` (15 languages); colors, fonts and shapes from the style of the website.
Port steps and rules: ../../PORTING.md and ../../ADR-002.md.
