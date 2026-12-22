# Blog 2 (Front Page)
A news front page for any subject and age group. The newest story is large, the next four stand beside it as a list, then a grid and the
last titles of each category. The categories are a bar in the brand color that stays on the screen. Layout ideas: Polygon, Anime Corner.

- A post without its own design has a column with the latest posts beside the text (under it on a phone).
- Static only: one exported page. The Worker (`TEMPLATES/worker/src/blog.ts`, the markup in `blog-looks.ts`) writes the content of each address in `#kit-seo`; the
  app adds the menu, the language, the light/dark mode, the age gate and the ads (header, after the post, footer, page).
- The posts come from the CMS (**Blogs**). The JavaScript of a post can ask TMDB without a token: `fetch("/_catalog/tmdb/movie/popular")`
  (the Worker adds the token of the TMDB link of the CMS; a blog without this link works too).
- A post without CSS gets the typography of the template (`.bk-prose`). A post with CSS (field or `<style>`) keeps its own design.
- A post with its own `<h1>` shows no second title and no cover above it.
- The language menu changes the words of the website, not the posts.

Build: `npm ci && npm run build:static` (files in `out/`).
