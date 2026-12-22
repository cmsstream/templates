# TEMPLATES

All website templates of the CMS. One GitHub repository: `cmsstream/templates` (beside `cmsstream/cms`).
We do not keep the git history of the original projects and we do not pull updates from them.

```
TEMPLATES/
├── kit/                      shared code + theme tokens (the only source of truth)
│   ├── cms.ts                settings of the website, hidden titles, reports (calls the CMS)
│   ├── aggregator.ts         /api/aggregator/<format>/... → our server for that format
│   ├── replicas.ts           videos from all the replicas of the website, one clean list
│   ├── analytics.tsx         Cloudflare Web Analytics beacon (visits in the CMS)
│   ├── ads.tsx               ad places, page scripts, click ads, video ads (VAST)
│   ├── lists.ts              history and favorites (browser)
│   ├── seo.ts                title, description, canonical, Open Graph, JSON-LD, sitemap, robots
│   └── theme.css             design tokens (colors, fonts, radius, spacing)
├── sync-kit.mjs              copies kit/ into src/kit/ of each template
├── ANIME/
│   ├── TEMPLATE_1/           a TypeScript project, changed to follow the contract
│   │   ├── template.json     name, category, original project, license, ad places
│   │   ├── LICENSE           the license of the original project (keep it)
│   │   └── src/kit/          copy of kit/ (do not edit here)
│   └── TEMPLATE_2/ ...
├── MANGA-MANHWA-WEBSTOON/
├── COMICS/
├── MOVIES-TV/
├── ADULT/
├── ANIME-ADULT/
├── MANGA-MANHWA-WEBSTOON-ADULT/
├── COMICS-ADULT/
└── BLOG/                     blogs: the posts come from the CMS, the Worker writes the pages

PROJECT/REFERENCE/            clones of projects in other frameworks (Vue, Svelte, Angular).
                              Read only, never deployed, not in git. We rebuild their UI in our framework.
```

## How the CMS uses this repository
- CMS → Websites → **Read templates from GitHub**: each folder `CATEGORY/TEMPLATE_N/` with a `template.json` is a template.
- CMS → Websites → Add: select a template. **Save and publish** copies it to **`VERSION/site-<id>/`**
  and Railway builds that folder. One website = one Railway service = one folder.
- Publish again replaces the same folder. No version numbers.
- Do not edit `VERSION/` by hand: the next update replaces it.
- The name, logo, color and ads of each website are not in the copy: the CMS sends them live.

## How to add a template
1. TypeScript/React project: copy it (without `.git`) into `CATEGORY/TEMPLATE_N/`.
   Other framework: clone it into `PROJECT/REFERENCE/`, then rebuild its pages, navigation and look in our framework.
2. Keep its `LICENSE`. No license or "NO LICENSE": use only the design idea, write the code again.
3. Remove all its data sources (external APIs, aggregator APIs, `.env` addresses). See the rules below.
4. Connect it to `src/kit/`: settings, ads, lists, SEO, theme. Its APIs go to our servers (see below).
5. Write `template.json`. Run `node sync-kit.mjs`, build, test with the demo of the CMS.

## The contract (each template)
| Rule | Detail |
|---|---|
| Data | Settings from the CMS (`CMS_URL`, `CMS_KEY`). Titles and videos from the API links of the CMS. No provider address in the code |
| Streams | From `CMS_REPLICAS` (`kit/replicas.ts`): our servers, in aggregator formats |
| One website | Each website has its own program; `CMS_KEY` is the key of that website |
| Pages | home, search, title, watch or read, my list, report, legal pages |
| Ad places | header, content, player, footer, page scripts, click ads, video ads |
| Theme | Logo, name, colors, font from the CMS → CSS variables of `theme.css`. No fixed colors in components |
| SEO | Server-rendered pages, own title and description per page, canonical, sitemap.xml, robots.txt, JSON-LD |
| Health | `/health` answers 200 |
| 18+ | Age check before the content; no title about minors |

## APIs of a template (our servers, in the formats of the aggregators)
A template written for an aggregator or catalog API needs **no code change**. Only the base address changes.

1. Say in `template.json` which variable is which format:
   `"apis": {"NEXT_PUBLIC_ANIFY_URL": "anify", "TMDB_URL": "tmdb"}`.
   Without it, the CMS reads `.env.example` and uses the hints of CMS → API formats.
2. A template that reads videos from several formats: `"replicas": ["anify", "consumet", "aniwatch"]`.
3. At Save and publish the CMS writes, for each format, the address of **our server** (CMS → API links):
   in the variable of step 1, in `CMS_API_<FORMAT>`, and in `CMS_REPLICAS` (JSON: name, format, url).
4. A call that must not show our address in the browser goes through `/api/aggregator/<format>/...` (`kit/aggregator.ts`).
5. A new format (manga, comics, movies, adult): add it in CMS → API formats, then add its API links. No CMS code change.
   `kit/replicas.ts` reads the videos of: `anify`, `kitsune_replica`, `consumet`, `aniwatch`, `miruro`, `anivexa`, `kuhi`.
   A new video format needs one reader there.

### How kit/replicas.ts asks each format (like its real client)
| Format | Calls |
|---|---|
| anify | `/episodes/{anilistId}` → for each provider with the episode: `/sources?id&episodeNumber&providerId&watchId&subType` |
| consumet | `/meta/anilist/episodes/{anilistId}` (`?dub=true` for dub) → `/meta/anilist/watch/{episodeId}` |
| aniwatch | `/api/v2/hianime/search?q={title}` → `/anime/{id}` (same `anilistId`) → `/anime/{id}/episodes` → `/episode/servers` → `/episode/sources` |
| kitsune_replica, miruro, anivexa | `/episodes/{anilistId}` (providers under `providers`, or at the top level) → `GET /{episode id}` (`watch/{p}/{id}/{sub\|dub}/{p}-{n}`) |
| kuhi | `/anime/extract/{anilistId}?e={n}&type={sub\|dub}` |

- A maximum of 3 providers (or servers) for each replica. Each call waits 30 seconds maximum. Episode lists and ID mappings stay 10 minutes in memory.
- A replica that fails gives nothing; the others still answer. `cleanStreams` keeps https videos only.
- The player plays each address directly (no proxy). Our servers must give addresses that play without special headers.
- Loading states: `<LogoLoader>` of `kit/logo-loader.tsx` shows the logo of the website (its name if it has no logo).
  Players use `useBuffering` and `EmbedFrame` of `kit/player-loading.tsx`. Never a spinner or a picture of the template.
- Language: `loadSite()` puts the language of the visitor in `site.language` (`kit/language.ts`: choice in the menu, browser,
  country, English). Bots get the default language of the CMS. `site.content_language` keeps the default language (manga
  chapters). Put `<LanguageMenu>` of `kit/language-menu.tsx` next to each `<ModeToggle>`, with the same class.
- Tests: `node --test kit-tests/` (uses the TypeScript package of `ANIME/TEMPLATE_1`; run `npm install` there first).
- Logs: each call is in the server log (Railway → the service of the website → Logs), lines start with `[replicas]`,
  with the full address, status and time. The same calls without the addresses are in the browser console (F12 → Console,
  group `[replicas] AniList … episode …`). `REPLICA_LOG=off` on Railway stops the server lines.

Contracts of the formats: `CMS/docs/research/AGGREGATOR_CONTRACTS.md`.

## Sources
- Our servers must use content that we have the rights to show.
- The CMS has a **Banned sources** list. An API link can never point to a blocked site, aggregator, player or proxy.
- After a copyright complaint the admin hides the title (CMS → Hidden titles). The template receives the list in
  the settings of the website (`search.hidden` for AniList IDs, `hidden` for all catalogs) and must not show it.
