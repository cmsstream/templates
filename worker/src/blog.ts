// The websites of the category "blog" (BLOG templates). All the pages are HTML that the Worker writes: the browser needs no
// data and no app for the text. The app of the template adds the menu, the ads, the language and the light/dark mode.
//   /                  the newest post, then the others (?page=2)
//   /category/<slug>   the posts of a category
//   /<slug>            one post, with its own HTML, CSS and JavaScript (blog-code.ts)
//   /search?q=         words in the title, the description or the category
//   /legal             the legal text and the contact
//   /_preview/<token>  a post that is not published, with the link of the CMS
//   /<key>.txt         the proof for IndexNow (core/blog.py of the CMS)
import type { Site } from "../../kit/cms";
import { wordsFor } from "../../kit/text";
import { blogWords, blogWordsFor, type BlogWords } from "./blog-words";
import { postMarkup, type PostCode } from "./blog-code";
import { breadcrumb, clip, escape, json, writePage, type PageInfo } from "./page";
import type { SharedCache } from "./redis";

type Summary = {
  slug: string; title: string; description: string; cover: string; category: string;
  published: string | null; updated: string; minutes: number;
};
type Category = { slug: string; name: string; description: string };
type Blog = { posts: Summary[]; categories: Category[]; indexnow: string };
type Post = Summary & PostCode & { category_name: string };
type Context = { waitUntil(promise: Promise<unknown>): void };

const LIST_SECONDS = 60;
const PAGE_SECONDS = 120; // with the list and the browser: a new post shows in 5 minutes
const ON_PAGE = 12;

export const isBlog = (site: Site) => site.category === "blog";

/** A public answer of the CMS. null: no such thing. The last good answer (Redis) if the CMS does not answer. */
async function ask<T>(cms: string, path: string, key: string, seconds: number, cache: SharedCache): Promise<T | null> {
  const name = `https://settings.cache/${key}`;
  const saved = seconds ? await cache.match(name) : undefined;
  if (saved) return await saved.json() as T;
  try {
    const answer = await fetch(`${cms.replace(/\/+$/, "")}/api/catalog/public/${path}`, { signal: AbortSignal.timeout(10_000) });
    if (answer.status === 404) return null;
    if (!answer.ok) throw new Error(`CMS ${answer.status}`);
    const text = await answer.text();
    if (seconds) {
      await cache.put(name, new Response(text, { headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${seconds}` } }));
      await cache.backup?.(name, text);
    }
    return JSON.parse(text) as T;
  } catch (error) {
    const old = seconds ? await cache.old?.(name) : undefined;
    if (old) return await old.json() as T;
    throw error;
  }
}

const enc = encodeURIComponent;
const blogOf = async (site: Site, cms: string, cache: SharedCache) =>
  await ask<Blog>(cms, `blog?site=${enc(site.host)}`, `blog/${site.host}`, LIST_SECONDS, cache) ?? { posts: [], categories: [], indexnow: "" };

export async function indexNowProof(site: Site, key: string, cms: string, cache: SharedCache): Promise<boolean> {
  return (await blogOf(site, cms, cache)).indexnow === key;
}

// --- Pieces of the pages. A word with data-w changes to the language of the visitor (src/components/shell.tsx). ----------------

const word = (site: Site, name: keyof BlogWords, n?: number) =>
  `<span data-w="${name}"${n === undefined ? "" : ` data-n="${n}"`}>${escape(blogWordsFor(site.language)[name].replace("{n}", String(n ?? "")))}</span>`;
const kitWord = (site: Site, name: "home" | "lost" | "goHome" | "search" | "contact" | "legal") =>
  `<span data-k="${name}">${escape(wordsFor(site.language)[name])}</span>`;
function day(site: Site, iso: string | null) {
  if (!iso) return "";
  const text = new Intl.DateTimeFormat(site.language, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
  return `<time datetime="${escape(iso)}" data-date>${escape(text)}</time>`;
}
const dayOf = (iso: string | null) => (iso ?? "").slice(0, 10);
const meta = (site: Site, post: Summary) => `<span class="bk-meta">${day(site, post.published)}${word(site, "minutes", post.minutes)}</span>`;

function cover(post: Summary, category: string, first = false) {
  return post.cover
    ? `<span class="bk-cover"><img src="${escape(post.cover)}" alt="" width="1280" height="720" ${first ? `fetchpriority="high"` : `loading="lazy"`} decoding="async"/></span>`
    : `<span class="bk-cover bk-cover-none" aria-hidden="true"><span>${escape(category)}</span></span>`;
}

/** A card: the cover with its obi (the paper band of a Japanese book) that carries the title. */
function card(site: Site, blog: Blog, post: Summary, level: "h2" | "h3", lead = false) {
  const category = blog.categories.find((c) => c.slug === post.category)?.name ?? "";
  return `<article class="${lead ? "bk-lead" : "bk-card"}"><a href="/${post.slug}">${cover(post, category, lead)}`
    + `<span class="bk-obi"><span class="bk-cat">${escape(category)}</span><${level} dir="auto">${escape(post.title)}</${level}>`
    + `<span class="bk-text" dir="auto">${escape(post.description)}</span>${meta(site, post)}</span></a></article>`;
}
const grid = (site: Site, blog: Blog, posts: Summary[], level: "h2" | "h3") =>
  `<div class="bk-grid">${posts.map((post) => card(site, blog, post, level)).join("")}</div>`;

function pager(site: Site, path: string, page: number, pages: number) {
  if (pages < 2) return "";
  const link = (n: number, name: "newer" | "older", rel: string) =>
    `<a class="bk-button" rel="${rel}" href="${path}${n === 1 ? "" : `?page=${n}`}">${word(site, name)}</a>`;
  return `<nav class="bk-pager" aria-label="${escape(wordsFor(site.language).morePages)}">${page > 1 ? link(page - 1, "newer", "prev") : "<span></span>"}`
    + `${word(site, "page", page)}${page < pages ? link(page + 1, "older", "next") : "<span></span>"}</nav>`;
}

const empty = (site: Site, name: "noPosts" | "noMatch") => `<p class="bk-empty">${word(site, name)}</p>`;
/** The page number of ?page=. 0: not a page of this list. */
function pageOf(url: URL, count: number) {
  const pages = Math.max(1, Math.ceil(count / ON_PAGE));
  const asked = url.searchParams.get("page") ?? "1";
  const page = /^[1-9]\d{0,3}$/.test(asked) ? Number(asked) : 0;
  return { page: page <= pages ? page : 0, pages };
}
const slice = (posts: Summary[], page: number) => posts.slice((page - 1) * ON_PAGE, page * ON_PAGE);
const listLd = (site: Site, posts: Summary[]) => ({
  "@context": "https://schema.org", "@type": "ItemList",
  itemListElement: posts.map((post, i) => ({ "@type": "ListItem", position: i + 1, name: post.title, url: `https://${site.host}/${post.slug}` })),
});

// --- Pages ----------------------------------------------------------------------------------------------------------------

function homePage(site: Site, blog: Blog, url: URL): PageInfo | null {
  const { page, pages } = pageOf(url, Math.max(0, blog.posts.length - 1)); // the newest post is above the list
  if (!page) return null;
  const [lead, ...rest] = blog.posts;
  const posts = slice(rest, page);
  return {
    title: page === 1 ? site.name : `${blogWordsFor(site.language).page.replace("{n}", String(page))} | ${site.name}`,
    description: clip(site.description, 160), canonical: page === 1 ? "/" : `/?page=${page}`, image: lead?.cover || undefined,
    jsonLd: [{
      "@context": "https://schema.org", "@type": "Blog", name: site.name, description: site.description, url: `https://${site.host}/`,
      inLanguage: site.language,
    }, listLd(site, page === 1 && lead ? [lead, ...posts] : posts)],
    content: `<h1 class="bk-line" dir="auto">${escape(site.description || site.name)}</h1>`
      + (!lead ? empty(site, "noPosts") : page === 1 ? card(site, blog, lead, "h2", true) : "")
      + (posts.length ? `<section class="bk-section"><h2 class="bk-heading">${word(site, "latest")}</h2>${grid(site, blog, posts, "h3")}</section>` : "")
      + pager(site, "/", page, pages),
  };
}

function categoryPage(site: Site, blog: Blog, slug: string, url: URL): PageInfo | null {
  const category = blog.categories.find((c) => c.slug === slug);
  const all = blog.posts.filter((post) => post.category === slug);
  const { page, pages } = pageOf(url, all.length);
  if (!category || !page) return null;
  const posts = slice(all, page), path = `/category/${slug}`;
  return {
    title: `${category.name} | ${site.name}`, description: clip(category.description || site.description, 160),
    canonical: page === 1 ? path : `${path}?page=${page}`, image: all[0]?.cover || undefined,
    jsonLd: [breadcrumb(site, [[site.name, "/"], [category.name, path]]), listLd(site, posts)],
    content: `<header class="bk-top"><h1 dir="auto">${escape(category.name)}</h1>${category.description ? `<p dir="auto">${escape(category.description)}</p>` : ""}</header>`
      + grid(site, blog, posts, "h2") + pager(site, path, page, pages),
  };
}

function searchPage(site: Site, blog: Blog, url: URL): PageInfo {
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const parts = plain(q).split(/\s+/).filter(Boolean);
  const names = Object.fromEntries(blog.categories.map((c) => [c.slug, c.name]));
  const posts = blog.posts.filter((p) => { const text = plain(`${p.title} ${p.description} ${names[p.category] ?? ""}`); return parts.every((x) => text.includes(x)); });
  const t = blogWordsFor(site.language);
  return {
    title: `${wordsFor(site.language).search} | ${site.name}`, description: clip(site.description, 160), canonical: "/search", noindex: true,
    content: `<header class="bk-top"><h1>${word(site, "searchPosts")}</h1><form class="bk-search" action="/search" role="search">`
      + `<input type="search" name="q" value="${escape(q)}" aria-label="${escape(t.searchPosts)}" data-label="searchPosts" maxlength="100" autocomplete="off" dir="auto"/>`
      + `<button class="bk-button">${kitWord(site, "search")}</button></form></header>`
      + (posts.length ? grid(site, blog, posts.slice(0, 48), "h2") : empty(site, blog.posts.length ? "noMatch" : "noPosts")),
  };
}

function legalPage(site: Site): PageInfo {
  return {
    title: `${wordsFor(site.language).legal} | ${site.name}`, description: clip(site.description, 160), canonical: "/legal",
    content: `<header class="bk-top"><h1>${kitWord(site, "legal")}</h1></header><div class="bk-legal"><p dir="auto">${escape(site.legal)}</p>`
      + `<p>${kitWord(site, "contact")}: <a href="mailto:${escape(site.contact)}">${escape(site.contact)}</a></p></div>`,
  };
}

function postPage(site: Site, blog: Blog, post: Post, preview: boolean): PageInfo {
  const path = `/${post.slug}`, published = post.published ?? post.updated;
  const crumbs = `<nav class="bk-crumbs"><a href="/">${kitWord(site, "home")}</a><a href="/category/${post.category}" dir="auto">${escape(post.category_name)}</a></nav>`;
  const changed = dayOf(post.updated) > dayOf(published) ? `<span>${word(site, "updated")} ${day(site, post.updated)}</span>` : "";
  const info = `<p class="bk-meta">${day(site, published)}${changed}${word(site, "minutes", post.minutes)}</p>`;
  // The post has its own main title: the page does not write a second one.
  const own = /<h1[\s>]/i.test(post.html);
  const head = own ? `<header class="bk-post-line">${crumbs}${info}</header>`
    : `<header class="bk-post-head">${crumbs}<h1 dir="auto">${escape(post.title)}</h1><p class="bk-standfirst" dir="auto">${escape(post.description)}</p>${info}`
      + `</header>${post.cover ? `<div class="bk-post-cover">${cover(post, "", true)}</div>` : ""}`;
  const others = blog.posts.filter((p) => p.slug !== post.slug);
  const near = [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, 3);
  const publisher = { "@type": "Organization", name: site.name, url: `https://${site.host}/`, ...(site.logo_url ? { logo: site.logo_url } : {}) };
  return {
    title: `${post.title} | ${site.name}`, description: clip(post.description, 200), canonical: path, image: post.cover || undefined,
    type: "article", noindex: preview,
    jsonLd: [{
      "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.description,
      ...(post.cover ? { image: [post.cover] } : {}), datePublished: published, dateModified: post.updated > published ? post.updated : published,
      articleSection: post.category_name, inLanguage: site.language, mainEntityOfPage: `https://${site.host}${path}`,
      author: publisher, publisher,
    }, breadcrumb(site, [[site.name, "/"], [post.category_name, `/category/${post.category}`], [post.title, path]])],
    content: (preview ? `<p class="bk-preview" role="status">Preview of the CMS. Only people with this link see it.</p>` : "")
      + `<article class="bk-post">${head}${postMarkup(post)}</article><div id="bk-ad"></div>`
      + (near.length ? `<section class="bk-section"><h2 class="bk-heading">${word(site, "more")}</h2>${grid(site, blog, near, "h3")}</section>` : ""),
  };
}

const lostPage = (site: Site, path: string): PageInfo => ({
  title: site.name, description: clip(site.description, 160), canonical: path, noindex: true,
  content: `<header class="bk-top"><h1>${kitWord(site, "lost")}</h1><p><a class="bk-button" href="/">${kitWord(site, "goHome")}</a></p></header>`,
});

function sitemap(site: Site, blog: Blog) {
  const row = (path: string, date?: string) => `<url><loc>https://${escape(site.host)}${path}</loc>${date ? `<lastmod>${dayOf(date)}</lastmod>` : ""}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + [row("/", blog.posts[0]?.updated), ...blog.categories.map((c) => row(`/category/${c.slug}`)), ...blog.posts.map((p) => row(`/${p.slug}`, p.updated))].join("\n")
    + "\n</urlset>\n";
}

/** All the addresses of a blog. shell: the exported page of the template (its app), the same for all. */
export async function blogResponse(site: Site, url: URL, cms: string, cache: SharedCache, ctx: Context, shell: () => Promise<Response>): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const key = `https://pages.cache/${url.host}${url.pathname}${url.search}`;
  const preview = path.match(/^\/_preview\/([\w:.-]{10,200})$/)?.[1];
  if (!preview) {
    const saved = await cache.match(key);
    if (saved) return saved;
  }
  let page: PageInfo | null = null, status = 200, blog: Blog;
  try {
    blog = await blogOf(site, cms, cache);
    if (path === "/sitemap.xml") {
      return new Response(sitemap(site, blog), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": `public, max-age=${PAGE_SECONDS}` } });
    }
    const category = path.match(/^\/category\/([\w-]+)$/)?.[1], slug = path.match(/^\/([\w-]+)$/)?.[1];
    if (preview) {
      const post = await ask<Post>(cms, `blog/post?site=${enc(site.host)}&preview=${enc(preview)}`, "", 0, cache);
      page = post && postPage(site, blog, post, true);
    } else if (path === "/") page = homePage(site, blog, url);
    else if (path === "/search") page = searchPage(site, blog, url);
    else if (path === "/legal") page = legalPage(site);
    else if (category) page = categoryPage(site, blog, category, url);
    else if (slug && blog.posts.some((p) => p.slug === slug)) { // an unknown address does not ask the CMS
      const post = await ask<Post>(cms, `blog/post?site=${enc(site.host)}&slug=${enc(slug)}`, `post/${site.host}/${slug}`, LIST_SECONDS, cache);
      page = post && postPage(site, blog, post, false);
    }
  } catch {
    return new Response("The blog does not answer. Try again in a few minutes.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  if (!page) { page = lostPage(site, path); status = 404; }
  // The categories of the menu and the words in all the languages, for the app.
  const data = json({ categories: blog.categories.map(({ slug, name }) => ({ slug, name })), words: blogWords });
  page.content = `<script>window.__BLOG__=${data}</script><div class="bk-page" lang="${site.language}" dir="${site.language === "ar" ? "rtl" : "ltr"}">${page.content}</div>`;
  const html = writePage(await (await shell()).text(), site, page);
  const response = new Response(html, {
    status, headers: {
      "Content-Type": "text/html; charset=utf-8", "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": preview ? "private, no-store" : `public, max-age=${status === 200 ? PAGE_SECONDS : 60}`,
    },
  });
  if (status === 200 && !preview) ctx.waitUntil(cache.put(key, response.clone()));
  return response;
}
