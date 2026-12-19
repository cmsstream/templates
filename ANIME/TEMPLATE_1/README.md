# ANIME / TEMPLATE_1 — based on Kitsune

Original project: https://github.com/Dovakiin0/Kitsune (MIT, see LICENSE). Copied at commit c7fa855.

## What changed
- Videos: only from the CMS (`/api/watch/{anilistId}/{n}` → CMS streams). The CMS uses licensed sources only.
- Removed: the 12 upstream provider modules, the HLS proxy, the Companion app, the megaplay.buzz fallback player,
  PocketBase (accounts, profiles, comments), the Google Analytics ID of the original project.
- Lists and progress: in the browser (`hooks/use-get-bookmark.tsx`).
- Titles: AniList, only if the CMS permits AniList for the website. Hidden titles of the CMS are removed.
- Shared code: `src/kit/` (copy of `TEMPLATES/kit`, do not edit here). Theme: `--brand` from the CMS color.
- New pages: `/me`, `/report`, `/legal`, `/health`, `robots.txt`, `sitemap.xml`. SEO of title pages: `app/anime/[slug]/layout.tsx`.

## Local test
```
cp .env.example .env.local   # CMS_URL, CMS_KEY, SITE_HOST
npm install
npm run dev
```

## Not translated
The texts of the original pages are English. The new pages use `lib/text.ts` (en, fr, ar).
