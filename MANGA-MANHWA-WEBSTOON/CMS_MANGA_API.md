# API format `cms_manga_api`

Titles, chapters and page pictures for the Manga / Manhwa / Webtoon templates, normal and 18+. It replaces AniList, MangaDex and
MyAnimeList. The full answers of the API: `API_DOCUMENTATION.md` (project folder).

- Adapter: `src/catalog/cms_manga_api.ts`, the same file in the 4 templates (`MANGA-MANHWA-WEBSTOON` and
  `MANGA-MANHWA-WEBSTOON-ADULT`, TEMPLATE_1 and TEMPLATE_2). Change the four together.
- Switch: `src/catalog/index.ts`. A website with an API link of the format `cms_manga_api` uses only this API. A website
  without it works as before.
- No key. The address of the API link is the base address, for example `https://BASE_URL`.

## Endpoints

| Endpoint | The adapter takes | Where it shows | Kept |
| --- | --- | --- | --- |
| `GET /api/manga/section/latest-updates?page&limit` | `manga_list[]`, `pagination.next_cursor` (empty: last page) | Latest updates, Discover, genres, filters | 10 min |
| `GET /api/manga/section?id&adult&range&limit` | `items[]` (one page only) | Trending, Popular, New on the home page, `/new`, `/random` | 30 min |
| `GET /view-all/latest-updates.data?_routes=pages%2FViewAllPage` | only `allGenres` (the adapter decodes the flat list) | Genre tabs and filters | 24 h |
| `GET /api/manga/{id}/chapters/list` | all the entries | Chapter list, previous / next chapter | 10 min |
| `GET /api/uploads/{chapterId}/images` | `images[]` in order: `url`, and `w`, `h` for the 18+ readers; `manga` for a title that no list gave | Reader | 10 min |
| `GET /uploads/{file}`, `GET /chapters/{path}/{file}` | the picture, full size — written as `/_media/...` on the domain of the website (the Worker asks the CMS relay, the CMS asks the media service: `CMS/media/`) | Covers, reader pages | 7 days (Worker) |

Not used:
- `GET /uploads/thumbs/320/...`: the rule is known for one `.webp` file only. The covers use the full picture.
- `GET /api/manga/{id}/collections`: its titles have no `is_adult`, so a website for all ages cannot check them.

## Lists

| Template asks | Normal | Adult |
| --- | --- | --- |
| `updated`, or no sort | `section/latest-updates` | 4 pages of 28 latest updates with `adult=1`, only the adult titles |
| `trending` | `id=top_rated&range=daily` | the same 4 pages, most tracked first |
| `popular`, `score` | `id=top_rated&range=monthly` | the same 4 pages, most tracked (or best score) first |
| `newest` | `id=recently_added&range=daily` | the same 4 pages, latest update first |
| genre, status, country | 4 pages of 28 latest updates, then the adapter filters them | the same, with `adult=1` |
| search text | no endpoint yet: "the catalog does not answer" | the same |

The filters look only at the latest updates, because the API has no filter. A filtered page can have few titles or none.

18+: `adult=1` gives the adult titles mixed with the others, and `/api/manga/section` does not say which title is adult.
Thus the 18+ templates use only `section/latest-updates`, and the number of titles on a page changes.

## Title

| Template | API | Note |
| --- | --- | --- |
| `id`, `catalogId` | `id` | `catalog` is `cms_manga_api` (reports, hidden titles) |
| `name` | `title`, else `title_romanized`, else `title_native` | |
| `otherNames` | `title_romanized`, `title_native` | |
| `cover` | `photo` with the base address | empty in normal mode when `is_blurworthy` |
| `status` | `Ongoing`, `Completed`, `Hiatus` | `RELEASING`, `FINISHED`, `HIATUS` |
| `country` | `country_of_origin` | |
| `genres` | `genres` | empty for the titles of `/api/manga/section` |
| `kind` | `ONE_SHOT` with the genre "One Shot", else `MANGA` | |
| `score` | `avg_rating` × 10 | none when `rating_count` is 0 |
| `popularity` | `tracked_count` | |
| `count` | `chapter_count` | |
| `adult` | `is_adult` | |
| `text`, `year`, `people`, `tags`, `banner`, `related`, `recommended` | not in the API yet | empty |

## Chapter

| Template | API | Note |
| --- | --- | --- |
| `id`, `number` | `chapter_number` | address: `/title/1029/4.2` |
| `season` (volume) | `volume_number` | |
| `name` | `chapter_title` | empty for "Chapter 1" or "Episode 1" |
| `date` | `date_added` | |
| `pages` | `page_count` | |

One chapter number can come many times (one for each group). The adapter keeps one: the language of the website, else
English, else any language; then the first group in the order of the API. Entries with 0 pages are left out.

## Normal and adult

`MODE` in `src/catalog/index.ts` selects the mode: `adult: false` in `MANGA-MANHWA-WEBSTOON`, `adult: true` in
`MANGA-MANHWA-WEBSTOON-ADULT`.

- **Normal** (`adult: false`): only titles with `is_adult: false`.
- **Adult** (`adult: true`): only titles with `is_adult: true` that pass the 18+ rule of `safety.ts`. The rule needs the
  genres, thus a title that is not in the lists opened before or in the first 4 pages of the latest updates does not open.
  The details endpoint solves this.
- The genres Loli and Shota never show, in the two modes.

## Missing endpoints

1. **Details of a title** (`GET /api/manga/{id}`?): description, genres, status, `is_adult`, authors, year, related titles.
   Today a title opened directly has only its name, cover, country and chapters, and normal mode cannot check `is_adult`.
2. **Search** by name.
3. **Filter by genre**, status and country, and a popular list with pages.

## To check on the real address

- `adult=1` on `section/latest-updates`: the 18+ templates need it. If the API ignores it, their lists stay empty.
-  `range=daily` with `top_rated`: not in the captured calls.
- `limit` values other than 28 (latest updates) and 20 (sections). The templates ask for 10 to 30.
- The endpoint of the page pictures without the header `sec-fetch-site`, and the pictures on another domain.

## The CMS and the Worker

- CMS: the API format `cms_manga_api` (a catalog, no key, no official address). One API link for the category manga (all
  ages) and one for manga adult (18+), each with the address of the API. Without it, the CMS does not publish the website.
- `template.json` of the four templates: `"apis": { "CMS_MANGA_API_URL": "cms_manga_api" }`.
- Static build (Cloudflare): the browser asks `/_catalog/cms_manga_api/...` of its own domain, and the Worker asks the CMS
  relay with the key of the Workers (`worker/src/keyed.ts`, `CMS/core/api.py`: `public_manga`). The API refuses Cloudflare
  Workers (403 HTML page), the relay on Railway gets `200`. The Worker permits only the paths above, keeps the answers
  (the times above), writes the address of each picture as `/_media/...` (same domain), and removes the titles that break
  the rules (Loli, Shota, and the 18+ rule for adult titles).
- The pictures are asked to `/_media/<path of the API>` of the same domain (`handleMedia`). The Worker asks the CMS
  (`public_manga_image`), the CMS asks the media service of the VPS (`CMS/media/`: `MEDIA_URL`, `MEDIA_KEY`), which keeps
  the Cloudflare clearance cookie (`cf_clearance`, obtained by headless Chromium when needed — `/chapters/...` is behind a
  Managed Challenge) and the pictures on disk. The Worker keeps each picture 7 days in the Cloudflare cache. Without the
  media service the Worker asks the API link directly (tests, a deploy by hand).
- Covers are `.jpg`, `.png` or `.webp`, and `/uploads/...` refuses `Referer` of another site for `.jpg`/`.png`: through
  `/_media/...` they no longer have this problem (the media service fetches them itself). The pages also send
  `Referrer-Policy: same-origin` (`worker/src/index.ts`).
- SEO pages and sitemap: `worker/src/titles.ts`, from the latest updates, else from the first chapter (normal only).
- The IDs are not the AniList IDs: old title addresses, hidden titles in the CMS and the lists in the browsers of the
  visitors do not fit the new titles.
