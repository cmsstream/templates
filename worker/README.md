# Worker of the static templates (ADR-002)

One Worker for each static template version (`cms-tpl-<folder>`). The template files (`out/`) are its static assets.
The CMS sends the domain of each website of the template to this Worker (Cloudflare route `domain/*`).

| Address | Answer |
|---|---|
| HTML pages | The exported page + `window.__SITE__` (public settings of the domain, 5 min cache), the style on `<html>`, title, description, canonical, Open Graph, JSON-LD, noindex rules, and the main text and links in `#kit-seo` (Google reads them first). Pages: 5 min cache. |
| `/anime/<id>` | The page `/anime/_` (one page for all titles). Hidden title: 410. |
| `/_next/*` | Directly from the assets (not through the Worker: free). |
| `__next.*.txt` | The data files of the app (dots → folders). |
| `/robots.txt`, `/sitemap.xml` | For each domain. |
| `/api/country` | The country of the visitor (ads). |
| `/_anilist` | AniList through one cache for all visitors (only for the pages of the same domain). |

Tests: `node --test worker-tests/` (fake Cloudflare, CMS and AniList; no network).
Deploy: the GitHub Action `.github/workflows/static-templates.yml` makes a package of each template (a GitHub release
named after the Worker). "Save and publish" in the CMS deploys it to the Cloudflare account of the website
(Resources → Cloudflare). By hand, with Wrangler: see `deploy.mjs`.

Known limit: a link to a title page makes a full page load (the data of `/anime/_` is for another ID); the page is fast
from the Worker cache.
