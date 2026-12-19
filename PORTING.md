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

## C. Static build (TEMPLATE_1 done, 2026-12-18)

Two builds of one template (next.config.mjs):
- `npm run build` (server, as before): Railway, one program for each website.
- `npm run build:static` → `out/`: Cloudflare, one copy for all websites. `CMS_URL` = the CMS that the browser asks.

How (copy this for TEMPLATE_2 to TEMPLATE_5):
- [x] `pageExtensions`: files that only one build uses end with `.server.ts(x)` or `.static.ts(x)`. Server only:
      `app/api/**/route.server.ts`, `app/health/route.server.ts`, `proxy.server.ts`, `layout.server.tsx`, pages that
      read the settings on the server (`page.server.tsx`).
- [x] Metadata files (`robots.ts`, `sitemap.ts`) keep their names: `scripts/build-static.mjs` hides them during the static
      build (pageExtensions does not apply to them).
- [x] One page frame for both builds (`components/site-shell.tsx`). Static: `components/static-site.tsx` loads the public
      settings (`window.__SITE__` from the Worker, else `/api/catalog/public/site`) and puts the style on `<html>`.
- [x] The query hooks do not change: `lib/api.ts` uses `lib/static-api.ts` in the static build (the same AniList code and
      the same CMS rules, `lib/site-filter.ts`, in the browser). Aliases: the static build has no Redis, the server build
      has no static API in the browser.
- [x] One page for all titles: `/anime/_` (`generateStaticParams`); `lib/slug.ts` reads the ID from the address.
- [x] Checked: static `/` and `/anime/21` with a style, settings from the public CMS endpoint; server build unchanged
      (17 API routes, /health, proxy, robots.txt, sitemap.xml).

Open (the static build works without them, with these limits):
- [ ] Videos: `/watch` is empty in the static build until the sources of the website sign their own links (ADR-002 §2).
      **A website that uses the kitsune_replica gateway keeps the server build.**
- [ ] Reports: a public report endpoint in the CMS (Origin check + rate limit); today the static report form fails.
- [x] `/api/country` (ads for some countries): the Worker answers it.
- [x] AniList limit: the browser asks through the AniList cache of the Worker (one cache for all visitors), and AniList
      directly only if the Worker fails.

Worker (TEMPLATES/worker, done 2026-12-18, 8 tests): settings in the HTML (`window.__SITE__`), style on `<html>`, SEO tags
and main text, `/anime/<id>` → `/anime/_`, data files (dots → folders), robots.txt and sitemap.xml for each domain,
`/api/country`, AniList cache (`/_anilist`, used by `lib/anilist.ts` in the static build). Deploy: GitHub Action.
- [x] CMS: "Save and publish" for a static template = the route of the domain to the Worker of the template (no Railway;
      a website that ran on Railway leaves it). Health check: `https://<domain>/robots.txt`.
- [x] Home sections of the 10 layout styles (kit/sections.tsx + sections.css): the home page keeps its hero, then
      renders `<HomeSections>` when `styleOf(site.style).layout` is in `KIT_LAYOUTS`; the hero root has `.kit-hero`.
      Layout "standard" keeps the home page of the template.
- [x] Template picker of the CMS: `preview.webp` in the template folder (a screenshot of the home page, 800x500,
      16:10, no style) and a short `description` in template.json.
- [x] Deploy: the Action puts a package of each template on a GitHub release (no secret). The CMS deploys it to the
      Cloudflare account that the admin selects on the website (Resources → Cloudflare: API token + account ID).

## Port method (TEMPLATE_2, 2026-12-18)

The fast and safe way for TEMPLATE_3 to TEMPLATE_5: copy TEMPLATE_1 (data, CMS video sources, player, the two
builds, the kit), then rebuild only the look of the upstream project with Tailwind 4 and the kit classes. Do not keep
the upstream data services, accounts or UI library. Files that carry the look: `components/navbar.tsx`, `footer.tsx`,
`hero-section.tsx`, `anime-card.tsx`, `app/page.tsx` (keep the `KIT_LAYOUTS` branch), `app/anime/watch/layout.tsx`
(change only the JSX), `app/anime/[slug]/page.tsx`. Then template.json (name, description, upstream, `worker`),
LICENSE (both copyrights), README, preview.webp. `.kit-button` is the brand button of the kit: neutral buttons use only
`rounded-[var(--kit-radius)]`. In a carousel, give the slide a fixed height (the carousel gives it none).
Each template must look very different (navigation, hero, card, home arrangement, detail and watch layout), not only
in colors. Layout traps found: `mx-auto` on a flex column item shrinks it to its content (add `w-full`); a sideways
scrolling row needs `[contain:paint]`, or Chrome adds its hidden cards to the page width.

## D. Home sections and layouts (not started)

- The home page uses the section components of the kit: hero, row, grid, bento, masonry, ranking, schedule.
- The layout of the style (`data-layout` on `<html>`) selects the arrangement. A template may keep its own hero and
  cards; the arrangement comes from the kit.

## E. Quality gate

- Automatic test of each style (20) at 375 px and 1440 px: no overflow, contrast, no console error, screenshots.
- SEO test without JavaScript (ADR-002 §6.5), when the Worker exists.
