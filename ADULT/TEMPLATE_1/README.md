# ADULT 1: dark, sectioned video site (blueprint: Pornhub)

An 18+ video site with neutral words and abstract placeholder pictures. Dark first, high density, strong thumbnails.
It works with all 20 styles of the CMS, light and dark, and with the visitor switch.

## The idea
- Header in three levels: logo + big search with a type selector (videos, channels, performers) + my list and light/dark;
  main menu whose items open wide panels with pictures (videos by sort, category tiles, channel logos, performer portraits);
  a thin row of tag chips that scrolls.
- Home in sections with "view more": newest, recently added, category tiles, longest, performers, channels.
- Video cards: 16:9 picture, duration badge, two-line title, channel, then date and score. Hover zoom and a save button that
  the keyboard reaches too.
- A left filter column (sort by date or length, year, categories with their own filter field) that is a plain GET form.

## Pages
`/` · `/videos` · `/search` (tabs videos / channels / performers, related tags, result count) · `/categories` (letter index) ·
`/channels` · `/channel/[id]` · `/performers` · `/performer/[id]` · `/title/[id]` (the player stage is on this page; related
videos in the right column, more from the channel below) · `/me` · `/report` · `/legal` · not-found, error, loading.

## Catalog
ThePornDB only (API link `theporndb`). Uses `list`, `details`, `facets`, `channels`, `channel`, `performers`, `performer`.
Only real data: no views, no uploader, no comments. The score shows as a percent with a bar only when the catalog has one.
Sorts and filters are the ones of `facets()`: newest, added, updated, longest, shortest, oldest, relevant; tags, year,
channel, performer. State is in the address.

## Words
`src/lib/words.ts` (15 languages) on top of `kit/text.ts`. Arabic uses logical classes and turned arrows.

## What is missing
- The video source: `PlayerStage` takes `sources` (empty today) and shows an honest "no source yet" state.
- Search suggestions while typing (the catalog has no suggestion endpoint; the field is a plain GET form).
- The catalog has no tag pictures: category tiles use an abstract picture made from the name.
