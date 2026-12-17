# TEMPLATES

All website templates of the CMS. One GitHub repository: `cmsstream/templates` (beside `cmsstream/cms`).
We do not keep the git history of the original projects and we do not pull updates from them.

```
TEMPLATES/
├── kit/                      shared code + theme tokens (the only source of truth)
│   ├── cms.ts                settings of the website, catalog, streams, reports (calls the CMS only)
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
└── COMICS-ADULT/

PROJECT/REFERENCE/            clones of projects in other frameworks (Vue, Svelte, Angular).
                              Read only, never deployed, not in git. We rebuild their UI in our framework.
```

## How the CMS uses this repository
- CMS → Templates → **Read templates from GitHub**: each folder `CATEGORY/TEMPLATE_N/` with a `template.json` is a template.
- CMS → Template servers → Add: select a template. On save, the CMS copies it to **`VERSION/[SERVER_NAME]/`**
  and Railway builds that folder. One template server = one Railway service = one folder.
- A change (Update all programs, or Deploy) replaces the same folder. No version numbers.
- Do not edit `VERSION/` by hand: the next update replaces it.
- The name, logo, color and ads of each website are not in the copy: the CMS sends them live.

## How to add a template
1. TypeScript/React project: copy it (without `.git`) into `CATEGORY/TEMPLATE_N/`.
   Other framework: clone it into `PROJECT/REFERENCE/`, then rebuild its pages, navigation and look in our framework.
2. Keep its `LICENSE`. No license or "NO LICENSE": use only the design idea, write the code again.
3. Remove all its data sources (scrapers, aggregator APIs, `.env` addresses). See the rules below.
4. Connect it to `src/kit/`: settings, catalog, streams, ads, lists, SEO, theme.
5. Write `template.json`. Run `node sync-kit.mjs`, build, test with the demo of the CMS.

## The contract (each template)
| Rule | Detail |
|---|---|
| Data | Only from the CMS (`CMS_URL`, `CMS_KEY`). No provider address in the code |
| Streams | `GET /api/catalog/titles/{id}/streams/{n}?language=xx`. The CMS chooses the licensed source |
| Many websites | One program serves many websites: the CMS finds the website by its address |
| Pages | home, search, title, watch or read, my list, report, legal pages |
| Ad places | header, content, player, footer, page scripts, click ads, video ads |
| Theme | Logo, name, colors, font from the CMS → CSS variables of `theme.css`. No fixed colors in components |
| SEO | Server-rendered pages, own title and description per page, canonical, sitemap.xml, robots.txt, JSON-LD |
| Health | `/health` answers 200 |
| 18+ | Age check before the content; no title about minors |

## Compatibility profiles (templates written for an aggregator API)
A template that calls an aggregator API keeps its code. Add the kit route
`src/app/api/aggregator/[...path]/route.ts` (`export { aggregator as GET, aggregator as POST } from "@/kit/aggregator";`)
and change only its base address. The CMS answers in the same format, with licensed sources only.

| Profile | Old base address | New base address | Routes |
|---|---|---|---|
| anify | `https://api.anify.tv` | `/api/aggregator/anify` | `/episodes`, `/sources` (`/info`, `/recent`: not yet) |
| kitsune | `NEXT_PUBLIC_LOCAL_PROXY_URL` | `/api/aggregator/kitsune` | `/episodes/{id}`, `/watch/...` |

Write the profile in `template.json`: `"compat": ["anify"]`. Contracts: `CMS/docs/research/AGGREGATOR_CONTRACTS.md`.

## Sources: licensed only
- A template never calls a streaming site, a scraper or an aggregator (Consumet, aniwatch-api, embed players...).
- In code taken from a project, replace each such address with `[LICENCED_API_URL]`, then call the CMS instead.
- The CMS has a **Banned sources** list. It refuses these addresses in all forms and removes them from all answers.
- A licensed partner is added in CMS → Streaming sources, with its contract. See `CMS/docs/LICENSED_API.md`.
