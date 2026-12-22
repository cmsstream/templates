// The small pieces of the blog pages that all the looks use (blog-looks.ts), and the data of a blog.
// A word with data-w changes to the language of the visitor (src/components/shell.tsx of the BLOG templates).
import type { Site } from "../../kit/cms";
import { wordsFor } from "../../kit/text";
import type { PostCode } from "./blog-code";
import { blogWordsFor, type BlogWords } from "./blog-words";
import { escape } from "./page";

export type Summary = {
  slug: string; title: string; description: string; cover: string; category: string;
  published: string | null; updated: string; minutes: number;
};
export type Category = { slug: string; name: string; description: string };
export type Blog = { posts: Summary[]; categories: Category[]; indexnow: string };
export type Post = Summary & PostCode & { category_name: string };

export const word = (site: Site, name: keyof BlogWords, n?: number) =>
  `<span data-w="${name}"${n === undefined ? "" : ` data-n="${n}"`}>${escape(blogWordsFor(site.language)[name].replace("{n}", String(n ?? "")))}</span>`;
export const kitWord = (site: Site, name: "home" | "lost" | "goHome" | "search" | "contact" | "legal") =>
  `<span data-k="${name}">${escape(wordsFor(site.language)[name])}</span>`;
export function day(site: Site, iso: string | null) {
  if (!iso) return "";
  const text = new Intl.DateTimeFormat(site.language, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
  return `<time datetime="${escape(iso)}" data-date>${escape(text)}</time>`;
}
export const dayOf = (iso: string | null) => (iso ?? "").slice(0, 10);
export const meta = (site: Site, post: Summary) => `<span class="bk-meta">${day(site, post.published)}${word(site, "minutes", post.minutes)}</span>`;

export function cover(post: Summary, category: string, first = false) {
  return post.cover
    ? `<span class="bk-cover"><img src="${escape(post.cover)}" alt="" width="1280" height="720" ${first ? `fetchpriority="high"` : `loading="lazy"`} decoding="async"/></span>`
    : `<span class="bk-cover bk-cover-none" aria-hidden="true"><span>${escape(category)}</span></span>`;
}
export const categoryName = (blog: Blog, post: Summary) => blog.categories.find((c) => c.slug === post.category)?.name ?? "";
