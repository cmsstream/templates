# Worker of the static templates (ADR-002)

One Worker for each static template version (`cms-tpl-<folder>`). The template files (`out/`) are its static assets.
The CMS sends the domain of each website of the template to this Worker (Cloudflare route `domain/*`).

| Address | Answer |
|---|---|
| HTML pages | The exported page + `window.__SITE__` (public settings of the domain, 5 min cache), the style on `<html>`, title, description, canonical, Open Graph, JSON-LD, noindex rules, and the main text and links in `#kit-seo` (Google reads them first). Pages: 5 min cache. |
| `/anime/<id>` | The page `/anime/_` (one page for all titles). Hidden title: 410. |
| `/title/<id>`, `/title/<id>/<unit>` | The templates with a catalog of the API links: one exported page for all titles (`/title/_`, `/title/_/_`; the same for `/genre/<x>`, `/channel/<x>`, ...: `keyedAssetPath`). Hidden title: 410. SEO data: `movies.ts`, `titles.ts`. |
| `/_next/*` | Directly from the assets (not through the Worker: free). |
| `__next.*.txt` | The data files of the app. GitHub builds flat names (`__next.a.b.txt`), Windows builds folders (`__next.a/b.txt`): the Anime templates open both (`assetPaths`). |
| `/<never_block>/...` | NeverBlock of ExoClick (`neverblock.ts`): banners, native ads, popunders and the video ad domain, for the visitors with an ad blocker who accepted the ads. The CMS gives each website its own path. |
| `/robots.txt`, `/sitemap.xml` | For each domain. |
| `/api/country` | The country of the visitor (ads). |
| `/_anilist` | AniList through one cache for all visitors (only for the pages of the same domain). |
| `/_catalog/<format>/...` | The catalogs of the API links (TMDB, OMDb, MyAnimeList, MangaDex, Comic Vine, Metron, AdultEmbed, PornAPI, cms_manga_api; `keyed.ts`): the Worker adds the key. GET only, only for the pages of the same domain, only the paths that the templates use (and the lists of TMDB, for the JavaScript of the blog posts). One cache for all visitors (1 to 24 hours). Videos that break the rule "no title about minors" (`safety.ts`) never leave the Worker. |
| All the pages of a **blog** (`blog.ts`) | The Worker writes the complete HTML: home, `/category/<slug>`, `/<post>`, `/search`, `/legal`, `/_preview/<token>`, `/sitemap.xml` and the IndexNow key file. The posts come from the CMS (`/api/catalog/public/blog`). `blog-code.ts` keeps the HTML, CSS and JavaScript of a post inside the post. A new post shows in about 5 minutes. |

The keys are in the secret `CATALOGS` of the Worker: `[{format, url, key}]`. The CMS writes it at "Save and publish" from the API
links of the website. All the websites of one template on one Cloudflare account share the Worker, thus the same keys.

The shared cache (optional, `redis.ts`): the secret `REDIS` = `{url, key}` of one Redis with a REST address (Upstash), from CMS ->
Cache. Order: cache of Cloudflare (one for each location), Redis (one for all), the catalog. Only the catalog answers that
visitors asked for. Redis deletes each one after 3 days. An old answer is used only when the catalog does not answer; the
settings of a website are kept there as a backup for when the CMS does not answer. Without Redis, or if it fails: no change.

Logs: each call to a catalog writes one line (path, status, time, challenge of Cloudflare or not, the first 500 characters of the
answer, never the key). See them in Cloudflare → the Worker → Observability → Live. Answers from the cache make no line.

Tests: `node --test worker-tests/` (fake Cloudflare, CMS and AniList; no network).
Deploy: the GitHub Action `.github/workflows/static-templates.yml` makes a package of each template (a GitHub release
named after the Worker). "Save and publish" in the CMS deploys it to the Cloudflare account of the website
(Resources → Cloudflare). By hand, with Wrangler: see `deploy.mjs`.

Known limit: a link to a title page makes a full page load (the data of `/anime/_` is for another ID); the page is fast
from the Worker cache.
