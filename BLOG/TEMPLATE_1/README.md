# Blog 1 (Obi)
A blog for any subject and age group. Each cover wears an obi, the paper band of a Japanese book, with the title. The newest post is
large, with its band in the brand color.

- Static only: one exported page. The Worker (`TEMPLATES/worker/src/blog.ts`) writes the content of each address in `#kit-seo`; the
  app adds the menu, the language, the light/dark mode, the age gate and the ads (header, after the post, footer, page).
- The posts come from the CMS (**Blogs**). No catalog and no API link.
- A post without CSS gets the typography of the template (`.bk-prose`). A post with CSS (field or `<style>`) keeps its own design.
- A post with its own `<h1>` shows no second title and no cover above it.
- The language menu changes the words of the website, not the posts.

Build: `npm ci && npm run build:static` (files in `out/`).
