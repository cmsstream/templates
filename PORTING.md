# Port a base template to the ADR-002 contract

Do these steps for each base template (ANIME/TEMPLATE_1 to TEMPLATE_5). Rules: ../ADR-002.md.

## A. Look (done for TEMPLATE_1, 2026-12-18)

- [x] Page colors only from the kit (Tailwind colors -> `var(--kit-*)`, `var(--brand)`). No fixed page colors.
- [x] Content on an image or a video: `.kit-on-media` (white text) on a dark fade (`from-black/..`). The fade into the
      page background is a short strip under the text, never behind it.
- [x] Fonts: `import "@/kit/fonts"` in the root layout, and the 13 font packages in package.json (see kit/fonts.ts).
- [x] `<html {...styleAttributes(site)} style={themeStyle(site)}>` (kit/seo.ts).
- [x] Icon-only buttons have a name from the words (`aria-label={t.…}`).
- [x] Checked with a light style and a dark style, at 375 px and 1280 px.

## B. Words

- [x] All texts from `@/kit/text` (15 languages). No text in the code.

## C. Static build (not started)

What blocks `output: "export"` in TEMPLATE_1 today, and the replacement:

| Today (server) | Static replacement |
|---|---|
| `app/api/*` (17 routes: AniList, info, episodes, search, schedule…) | The browser asks AniList directly (`lib/anilist.ts` in the browser). Cache: the browser and the Worker. |
| `app/api/watch` (replicas with the secret key) | The browser asks the API links of the website (public settings). A source that needs a secret signs its own links (ADR-002 §2). **Until the Kitsune gateway signs its own links, a website that uses it keeps the server build.** |
| `app/api/report` (CMS key) | The browser posts to a public CMS report endpoint (Origin check + rate limit). CMS work. |
| `getSite()` in `app/layout.tsx`, `legal`, `me`, `report`, `anime/[slug]/layout.tsx` | The Worker puts the public settings in the HTML; the app reads them (no request). Without the Worker: the browser asks `/api/catalog/public/site`. |
| `app/anime/[slug]` (one page for each title) | One shell page (`/anime/_`); the Worker serves it for every `/anime/{slug}-{id}` and writes the SEO HTML (ADR-002 §6.1). |
| `robots.ts`, `sitemap.ts` | The Worker makes them for each domain (ADR-002 §6.1). |

Two build modes in one template, so that nothing breaks during the change:
- `server` (today): `npm run build` — Railway, one program for each website.
- `static`: `STATIC=1 npm run build` → `out/` — Cloudflare, one copy for all websites. Server-only files are not used.

## D. Home sections and layouts (not started)

- The home page uses the section components of the kit: hero, row, grid, bento, masonry, ranking, schedule.
- The layout of the style (`data-layout` on `<html>`) selects the arrangement. A template may keep its own hero and
  cards; the arrangement comes from the kit.

## E. Quality gate

- Automatic test of each style (20) at 375 px and 1440 px: no overflow, contrast, no console error, screenshots.
- SEO test without JavaScript (ADR-002 §6.5), when the Worker exists.
