// A page names the files of its own build (/_next/...). After a publish, the files of the old build do not exist:
// a saved page of the old build has no design and no buttons. Thus each build has its own saved pages, and the browser
// asks for the page each time (it is one small file from the cache of Cloudflare).
declare const BUILD: string | undefined; // the commit: esbuild writes it in the package (static-templates.yml, deploy.mjs)

export const pageKey = (url: URL) =>
  `https://pages.cache/${typeof BUILD === "string" ? `${BUILD}/` : ""}${url.host}${url.pathname}${url.search}`;

/** The page for the browser: Cloudflare keeps it some minutes, the browser does not. */
export function forBrowser(page: Response): Response {
  const headers = new Headers(page.headers);
  headers.set("Cache-Control", "no-cache");
  return new Response(page.body, { status: page.status, headers });
}
