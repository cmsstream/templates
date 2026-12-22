// What the Worker gives to the app (window.__BLOG__, TEMPLATES/worker/src/blog.ts).
export type BlogData = { categories: { slug: string; name: string }[]; words: Record<string, Record<string, string>> };

export const blogData = (): BlogData =>
  (window as unknown as { __BLOG__?: BlogData }).__BLOG__ ?? { categories: [], words: { en: {} } };
