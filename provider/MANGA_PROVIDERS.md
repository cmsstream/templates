# Manga & Hentai Manga — provider research (live checks, 2026-12-22)

Catalog plan: **MangaBaka + AniList** (metadata only). This document lists the image providers for chapters/pages.
All checks below were run from the VPS (`scoplit-provider-1`) unless noted.

## 1. Normal / multi-language manga providers

| Source | Access | Languages | Adult? | Status from VPS | Verdict |
|---|---|---|---|---|---|
| **MangaDex** | Official public REST API `https://api.mangadex.org` | 40+ (`translatedLanguage[]`, `availableTranslatedLanguages`; tested Frieren: `en`, `fr`, `ru`, `tr`, `es-la`) | Yes (`safe`, `suggestive`, `erotica`, `pornographic`) | **200 OK**: search, chapter feed, `/at-home/server/{chapterId}`, page image (PNG, 3.2 MB) | **Tier 1 — primary** |
| **Comick** | Public catalog API `https://api.comick.dev` (docs: `https://api.comick.dev/docs/json`) | Per-title languages: `GET /v1.0/comic/{hid}/chapters?lang=xx`; tested `en`, `fr`, `it`, `ru`, `ar`; 0 for unavailable ones | Yes (`content_rating`: safe/suggestive/erotica/pornographic; live adult search works) | **200 OK** for `/v1.0/search`, `/v1.0/comic/{hid}`, chapters; `/chapter/{hid}/get_images` returned `[]` for tested chapters | **Tier 1/2 — secondary** (verify images per title; fallback to MangaDex) |
| **MangaFire** | Internal AJAX API `/ajax/read/...`; new `/api/v2/...` needs `vrf` token from a VM-obfuscated bundle | en/ja (+ some) | Some | **403** to VPS; API v2 requires `vrf` token (upstream changes Dec 2026) | **Avoid** (fragile, high maintenance) |
| **WeebCentral** | HTML | English | Partial | **200 OK** (164 KB home) | Tier 3 — HTML scraper only if needed |
| **MangaPill** | HTML | English | Partial | **200 OK** (78 KB home) | Tier 3 — HTML scraper only if needed |
| **Atsumaru** | HTML / SvelteKit | English | Partial | **200 OK** (121 KB home) | Tier 3 — HTML scraper only if needed |
| **MangaBuddy** | HTML | English | Partial | **200 OK** (21 KB home) | Tier 3 — HTML scraper only if needed |
| MangaKakalot / Manganato | HTML | English | – | **522** Cloudflare error | Not usable now |
| MangaReader | HTML | English | – | **522** Cloudflare error | Not usable now |
| MangaSee (mangasee123.com) | HTML | English | – | DNS/connection error | Not usable now |
| MangaPark | HTML | English | – | DNS/connection error | Not usable now |
| Bato.to | – | Multi (before) | – | Reported shutdown (2026-01-20); domain no longer a working provider | Excluded |
| Komiku | HTML | Indonesian | – | **403** Cloudflare | Not usable now |

## 2. Adult / hentai manga providers

| Source | Access | Languages | Status from VPS | Verdict |
|---|---|---|---|---|
| **MangaDex (adult ratings)** | Same official API with `contentRating[]=erotica&contentRating[]=pornographic` | Multi-language | **200 OK**: adult search, chapter feed, at-home page image | **Tier 1 — primary adult** |
| **nhentai** | Public API v2 `https://nhentai.net/api/v2` (docs `/api/v2/docs`, OpenAPI `/api/v2/openapi.json`) | Language tags (`language:english`, `language:japanese`, `language:chinese`, `translated`, etc.) | **200 OK**: search, gallery detail, image CDN `i.nhentai.net` / `i2.nhentai.net` (JPEG 200) | **Tier 1 — primary doujinshi/hentai** |
| **Hitomi.la** | No official API. Gallery JS: `https://ltn.gold-usergeneratedcontent.net/galleries/{id}.js`; `gg.js` for image URL mapping; nozomi search | Many (`language` field / tags; e.g. japanese, english, chinese, korean, …) | **200 OK**: gallery JS, `gg.js`; old `ltn.hitomi.la` host failed | **Tier 2 — high coverage, scraper** |
| **E-Hentai / ExHentai** | Site HTML + `https://api.e-hentai.org/api.php`; gallery → `/s/...` page → `hath.network` image (expiring `keystamp`) | Very broad language tags | **200 OK**: search, gallery, page, image URL; ExHentai returns empty without cookies | **Tier 2 — broad but heavier scraper; image proxy needed** |
| **HentaiFox** | HTML (`/search/?q=...`, galleries) | English | **200 OK** search/home | Tier 3 — extra HTML scraper |
| **IMHentai / AsmHentai / HentaiEra** | HTML (same site family: "hide-age-modal") | English | **200 OK** search/home | Tier 3 — extra HTML scraper (same parser may cover all three) |
| **HentaiNexus** | HTML | English | Home 200; tested search path 404 | Not verified as a source |
| **Hentai2Read** | HTML / JS | English | **403 Cloudflare "Just a moment..."** | Excluded |
| Mangadot (existing) | API + images | Multi? | Catalog JSON 200; covers `/uploads/...` 200; chapter images `/chapters/...` **502** (Cloudflare Turnstile, no clearance cookie) | Catalog/cover only; not a reliable page provider |

### Safety note

nhentai, Hitomi and E-Hentai include loli/shota/adult tags. The provider must apply our safety filter
(`mangaIsPermitted` / tag blocked list + title/description words) and drop any gallery tagged `loli`, `shota`,
`underage`, `school`, etc. before returning chapters/pages. Hitomi galleries also have a `blocked` flag.

## 3. Verified endpoint notes

### MangaDex
- **UA rule:** a browser Chrome UA gets `302 ... bot challenge page`; a descriptive non-browser UA works:
  `User-Agent: ScoplitManga/1.0 (contact: ...)`. Use that for all `api.mangadex.org` requests.
- Search: `GET /manga?title=...&limit=...&contentRating[]=safe&contentRating[]=suggestive` (repeat the param for multiple).
- Details: `GET /manga/{id}?includes[]=cover_art`.
- Chapters: `GET /manga/{id}/feed?translatedLanguage[]=en&order[chapter]=asc&contentRating[]=...`.
- Pages: `GET /at-home/server/{chapterId}` → `{ baseUrl, chapter: { hash, data: [...] } }` → image URL
  `{baseUrl}/data/{hash}/{file}`. Verified image `200 image/png`.
- Languages: `attributes.availableTranslatedLanguages`.

### Comick
- Base `https://api.comick.dev`; OpenAPI: `https://api.comick.dev/docs/json`.
- Search: `GET /v1.0/search?q=...` → array with `hid`, `slug`, `title`, `content_rating`, `external_ids`
  (`anilist`, `myanimelist`, `mangabaka`, `mangaupdates`), `md_covers`, `last_chapter`.
- Details: `GET /v1.0/comic/{hid}` or `/v1.0/comic/{slug}`.
- Chapters: `GET /v1.0/comic/{hid}/chapters?lang=en` → `{ chapters: [{ id, hid, chap, lang, ... }] }`.
- Chapter details: `GET /chapter/{hid}`; reader images: `GET /chapter/{hid}/get_images` (returned `[]` for the
  Frieren/Overflow chapters tested; `chapter.md_images` empty too — check per title; image host `meo.comick.pictures/{b2key}`).
- Tested chapter languages for Frieren: en (12 chapters), fr, it, ru, ar; es/ja/ko/zh/pt returned 0.
- Adult ratings are present in search (`pornographic`, `erotica`), e.g. `Overflow - Iretara Afureru Shimai no Kimochi`.
- API is not an official SLA; Cloudflare can challenge docs/old paths. Cache and fall back to MangaDex.

### nhentai API v2
- Base `https://nhentai.net/api/v2`; interactive docs `https://nhentai.net/api/v2/docs`; OpenAPI `/api/v2/openapi.json`.
- Search: `GET /search?query=...&sort=date|popular|popular-today|popular-week|popular-month&page=1`
  (query supports `language:english`, `artist:name`, tags, quotes, negation).
- Gallery: `GET /galleries/{id}` → `media_id`, `title`, `num_pages`, `pages[{ number, path, width, height, ... }]`, `tags`.
- Image: `https://i.nhentai.net/{page.path}` (also `i2.nhentai.net`, `i3.nhentai.net`); verified 200 `image/jpeg`.
- Rate limits (from API docs): 10 requests/min per IP anonymous; 20/min with User Token/API Key.
  API key from account settings (`Authorization: Key ...`). Send a descriptive User-Agent.
- New API (v2) replaced old `/api/gallery/...` endpoints (old paths return 403 "Use new API").
- Gallery tags include `language` (translated, english, japanese, chinese, …), `category`, `artist`, `tag`, etc.

### Hitomi.la
- Gallery metadata: `https://ltn.gold-usergeneratedcontent.net/galleries/{id}.js` → `var galleryinfo = {...}`
  with `id`, `language`, `tags`, `files[{ name, hash, width, height, hasavif }]`, `blocked`.
- Image URL needs `gg.js` (`https://ltn.gold-usergeneratedcontent.net/gg.js`, 21 KB of JS mapping) +
  hash routing; image CDN hosts vary (`*.hitomi.la` / `*.gold-usergeneratedcontent.net`).
- Search uses nozomi binary files (or scrape `search.html`); no official API.
- Old host `ltn.hitomi.la` failed from VPS; use `ltn.gold-usergeneratedcontent.net`.

### E-Hentai
- Search: `https://e-hentai.org/?f_search=...` → gallery links `https://e-hentai.org/g/{gid}/{token}/`.
- Gallery: `/g/{gid}/{token}/` → page links `https://e-hentai.org/s/{pageToken}/{gid}-{n}`.
- Page: `/s/...` → `<img id="img" src="...hath.network...">` (expiring URL).
- `https://api.e-hentai.org/api.php` (POST JSON) for metadata; ExHentai requires login cookies (empty response otherwise).
- Image URLs expire (`keystamp`), so the proxy must fetch pages near request time; do not cache image URLs long.

## 4. Recommended implementation order

1. **MangaDex** (`safe/suggestive` for all-ages, all four ratings for adult; 40+ languages)
   - Map from MangaBaka/AniList via `links.al` (AniList) / `links.mu` (MangaUpdates) / title search.
   - Chapters + at-home pages; custom UA; cache chapters 1 h; images via signed proxy/cache.
2. **nhentai** (adult only)
   - Search by title/artist; gallery details; pages from `i.nhentai.net`; cache per gallery 10–60 min; 10 req/min.
3. **Hitomi.la** (adult fallback)
   - Gallery JS + nozomi search + image URL expansion (`gg.js`); cache; proxy images with Referer `https://hitomi.la/`.
4. **Comick** (normal/adult secondary)
   - Map by `external_ids.anilist/mangabaka/mangaupdates`; chapters per `lang`; use only where `/get_images` returns images,
     otherwise fall back to MangaDex; cache.
5. **E-Hentai / ExHentai** (optional adult fallback)
   - Heavier HTML/token flow; short-lived image URLs; use proxy; enable only if coverage is needed.
6. **Optional English HTML extras** (only if data shows gaps):
   - WeebCentral, MangaPill, Atsumaru, MangaBuddy (normal); HentaiFox, IMHentai, AsmHentai, HentaiEra (adult).
   - Each needs its own parser; verify stability before adding.

### Provider interface

```
GET /manga/sources                           -> [{ id, name, languages, adult, tier }]
GET /manga/search?source=mangadex&q=...      -> normalized series [{ id, title, cover, ... }]
GET /manga/chapters?source=...&id=...&lang=  -> [{ id, number, title, language, pages }]
GET /manga/pages?source=...&chapter=...      -> [{ url, width, height, referer }]
```

- Normalize across sources; `headers/referer` per source; timeout per source; provider in-memory + disk cache.
- Worker routes relay/sign the provider and proxy images (with source referer/UA), so the browser never sees keys.
- Templates add a **Server** menu in the reader (MangaDex / nhentai / Hitomi / …), like video players.
- Apply safety filter on every source's tags/titles before returning anything.
- No iframe embeds for manga; the Server menu selects image sources (reader providers).

## 5. Catalog source note

- **MangaBaka** (`https://api.mangabaka.org/v2`, no auth): `search` / `series/{id}?schema=full`;
  `content_rating`: safe/suggestive/erotica/pornographic; tags with ratings; `total_chapters`, covers, descriptions,
  source IDs (`anilist`, `my_anime_list`, `manga_updates`, `kitsu`, …). Rate limits 30/min search, 180/min other.
- **AniList**: fallback + adult tag filtering/safety; MangaBaka misses some niche titles (e.g. `Sare Tsuma wa Ubawaretai` → 0).
- External IDs from MangaBaka map cleanly to MangaDex (`links.al`, `links.mu`) and Comick (`external_ids`).
  nhentai/Hitomi/E-Hentai do not share IDs → search + title/artist match (with safety filtering).
