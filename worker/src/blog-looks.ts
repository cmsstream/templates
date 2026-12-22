// The markup of the BLOG templates. The exported page of a template says which look it needs: <meta name="blog-look" content="2"/>
// (src/app/layout.tsx). Without it: look 1. The addresses, the data for Google and the words are the same in all the looks (blog.ts).
import type { Site } from "../../kit/cms";
import { categoryName, cover, dayOf, kitWord, meta, word, type Blog, type Post, type Summary } from "./blog-parts";
import { escape } from "./page";

type Level = "h2" | "h3";
export type Look = {
  /** The content of the home page under its title. lead: the newest post, only on the first page. */
  home(site: Site, blog: Blog, lead: Summary | undefined, posts: Summary[]): string;
  list(site: Site, blog: Blog, posts: Summary[], level: Level): string;
  /** The title of a post that has no <h1> of its own. */
  head(site: Site, blog: Blog, post: Post, crumbs: string, info: string): string;
  /** The post, its ad place and the links to other posts (others: the same category first). plain: a post without its own design. */
  post(site: Site, blog: Blog, article: string, others: Summary[], plain: boolean): string;
};
const AD = `<div id="bk-ad"></div>`;
const next = (site: Site, content: string) =>
  `<section class="bk-section"><h2 class="bk-heading">${word(site, "more")}</h2>${content}</section>`;

// --- 1: Obi ---------------------------------------------------------------------------------------------------------------

/** A card: the cover with its obi (the paper band of a Japanese book) that carries the title. */
function card(site: Site, blog: Blog, post: Summary, level: "h2" | "h3", lead = false) {
  const category = categoryName(blog, post);
  return `<article class="${lead ? "bk-lead" : "bk-card"}"><a href="/${post.slug}">${cover(post, category, lead)}`
    + `<span class="bk-obi"><span class="bk-cat">${escape(category)}</span><${level} dir="auto">${escape(post.title)}</${level}>`
    + `<span class="bk-text" dir="auto">${escape(post.description)}</span>${meta(site, post)}</span></a></article>`;
}
const grid = (site: Site, blog: Blog, posts: Summary[], level: "h2" | "h3") =>
  `<div class="bk-grid">${posts.map((post) => card(site, blog, post, level)).join("")}</div>`;

const obi: Look = {
  home: (site, blog, lead, posts) => (lead ? card(site, blog, lead, "h2", true) : "")
    + (posts.length ? `<section class="bk-section"><h2 class="bk-heading">${word(site, "latest")}</h2>${grid(site, blog, posts, "h3")}</section>` : ""),
  list: grid,
  head: (site, blog, post, crumbs, info) => `<header class="bk-post-head">${crumbs}<h1 dir="auto">${escape(post.title)}</h1>`
    + `<p class="bk-standfirst" dir="auto">${escape(post.description)}</p>${info}</header>`
    + (post.cover ? `<div class="bk-post-cover">${cover(post, "", true)}</div>` : ""),
  post: (site, blog, article, others) => article + AD + (others.length ? next(site, grid(site, blog, others.slice(0, 3), "h3")) : ""),
};

// --- 2: Front Page --------------------------------------------------------------------------------------------------------

const IN_LATEST = 4, IN_TOPIC = 4;

function story(site: Site, blog: Blog, post: Summary, level: Level, lead = false) {
  const category = categoryName(blog, post);
  return `<article class="${lead ? "bk-lead" : "bk-card"}"><a href="/${post.slug}">${cover(post, category, lead)}`
    + `<span class="bk-words"><span class="bk-cat" dir="auto">${escape(category)}</span><${level} dir="auto">${escape(post.title)}</${level}>`
    + `${lead ? `<span class="bk-text" dir="auto">${escape(post.description)}</span>` : ""}${meta(site, post)}</span></a></article>`;
}
const stories = (site: Site, blog: Blog, posts: Summary[], level: Level) =>
  `<div class="bk-grid">${posts.map((post) => story(site, blog, post, level)).join("")}</div>`;
/** The column "Latest posts": a small picture and the title. */
const latest = (site: Site, blog: Blog, posts: Summary[], tag: "section" | "aside") =>
  `<${tag} class="bk-latest"><h2 class="bk-heading">${word(site, "latest")}</h2>${posts.map((post) =>
    `<article class="bk-row"><a href="/${post.slug}"><span class="bk-words"><h3 dir="auto">${escape(post.title)}</h3>${meta(site, post)}</span>`
    + `${cover(post, categoryName(blog, post))}</a></article>`).join("")}</${tag}>`;
/** The last titles of each category, as text. */
function topics(blog: Blog) {
  const lists = blog.categories.map((c) => ({ c, posts: blog.posts.filter((p) => p.category === c.slug).slice(0, IN_TOPIC) })).filter((x) => x.posts.length);
  return lists.length < 2 ? "" : `<div class="bk-topics">${lists.map(({ c, posts }) =>
    `<section><h2><a href="/category/${c.slug}" dir="auto">${escape(c.name)}</a></h2><ul>${posts.map((post) =>
      `<li><a href="/${post.slug}" dir="auto">${escape(post.title)}</a></li>`).join("")}</ul></section>`).join("")}</div>`;
}

const frontPage: Look = {
  home(site, blog, lead, posts) {
    if (!lead) return stories(site, blog, posts, "h2");
    const side = posts.slice(0, IN_LATEST), rest = posts.slice(IN_LATEST);
    return `<div class="bk-front${side.length ? "" : " bk-front-one"}">${story(site, blog, lead, "h2", true)}${side.length ? latest(site, blog, side, "section") : ""}</div>`
      + (rest.length ? stories(site, blog, rest, "h2") : "") + topics(blog);
  },
  list: stories,
  head: (site, blog, post, crumbs, info) => `<header class="bk-post-head">${crumbs}<h1 dir="auto">${escape(post.title)}</h1>`
    + `<p class="bk-standfirst" dir="auto">${escape(post.description)}</p>${info}${post.cover ? cover(post, "", true) : ""}</header>`,
  post(site, blog, article, others, plain) {
    // A post with its own design gets all the width: no column beside it.
    const newest = [...others].sort((a, b) => dayOf(b.published).localeCompare(dayOf(a.published))).slice(0, 5);
    const side = plain && newest.length > 0;
    return (side ? `<div class="bk-read"><div>${article}${AD}</div>${latest(site, blog, newest, "aside")}</div>` : article + AD)
      + (others.length ? next(site, stories(site, blog, others.slice(0, 4), "h3")) : "");
  },
};

// --- 3: Plates ------------------------------------------------------------------------------------------------------------

/** The color of a category: its place in the menu (--n, globals.css of the template). */
const color = (blog: Blog, post: Summary) => `style="--n:${Math.max(0, blog.categories.findIndex((c) => c.slug === post.category))}"`;
/** The number of a post: the first post of the blog is 1. A draft has none. */
function numberOf(blog: Blog, post: Summary) {
  const at = blog.posts.findIndex((p) => p.slug === post.slug);
  return at < 0 ? "" : `<span class="bk-no">${blog.posts.length - at}</span>`;
}
function plate(site: Site, blog: Blog, post: Summary, level: Level, lead = false) {
  const category = categoryName(blog, post);
  return `<article class="bk-plate${lead ? " bk-lead" : ""}" ${color(blog, post)}><a href="/${post.slug}">`
    + `<span class="bk-mat"><span class="bk-label"><span dir="auto">${escape(category)}</span>${numberOf(blog, post)}</span>${cover(post, category, lead)}</span>`
    + `<span class="bk-words"><${level} dir="auto">${escape(post.title)}</${level}><span class="bk-text" dir="auto">${escape(post.description)}</span>`
    + `${meta(site, post)}</span></a></article>`;
}
const wall = (site: Site, blog: Blog, posts: Summary[], level: Level) =>
  `<div class="bk-grid">${posts.map((post) => plate(site, blog, post, level)).join("")}</div>`;

const plates: Look = {
  home: (site, blog, lead, posts) => (lead ? plate(site, blog, lead, "h2", true) : "") + (posts.length ? wall(site, blog, posts, "h2") : ""),
  list: wall,
  head: (site, blog, post, crumbs, info) => `<header class="bk-post-head${post.cover ? " bk-with-cover" : ""}" ${color(blog, post)}><div class="bk-mat">${crumbs}`
    + `<h1 dir="auto">${escape(post.title)}</h1><p class="bk-standfirst" dir="auto">${escape(post.description)}</p>${info}</div>`
    + `${post.cover ? cover(post, "", true) : ""}</header>`,
  post: (site, blog, article, others) => article + AD + (others.length ? next(site, wall(site, blog, others.slice(0, 3), "h3")) : ""),
};

const LOOKS: Record<string, Look> = { 1: obi, 2: frontPage, 3: plates };
export const lookOf = (shell: string): Look => LOOKS[/<meta name="blog-look" content="(\d)"/.exec(shell)?.[1] ?? "1"] ?? obi;
