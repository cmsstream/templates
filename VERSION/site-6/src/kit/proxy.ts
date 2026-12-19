// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Use in src/proxy.ts:  export { siteProxy as proxy } from "@/kit/proxy";
import { NextResponse, type NextRequest } from "next/server";
import { hostOf, loadSite, type Site } from "./cms";

// Pages that change for each visitor: the Cloudflare Worker does not keep them.
const PRIVATE = /^\/(api|me|report|health|watch)(\/|$)|^\/anime\/watch/;

/** Files that a network needs at the root: the push service worker, or a verification file. */
function rootFile(site: Site, path: string) {
  const name = path.slice(1);
  if (!name || name.includes("/")) return null;
  const push = site.ads?.find((ad) => ad.kind === "push" && ad.file?.name === name);
  if (push?.file) {
    return new NextResponse(push.file.content, {
      headers: { "Content-Type": "text/javascript; charset=utf-8", "Service-Worker-Allowed": "/", "Cache-Control": "no-cache" },
    });
  }
  const verify = site.verify?.find((v) => v.kind === "file" && v.name === name);
  if (verify) {
    const type = name.endsWith(".html") ? "text/html" : "text/plain";
    return new NextResponse(verify.content, { headers: { "Content-Type": `${type}; charset=utf-8` } });
  }
  return null;
}

/** One program serves many websites: the CMS finds the website by its address. */
export async function siteProxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/health") return NextResponse.next();
  if (path.startsWith("/_next/static/")) return NextResponse.next({ headers: { "X-Site-Cache": "86400" } });
  let site;
  try {
    site = await loadSite(hostOf(request.headers));
  } catch {
    return new NextResponse("The website does not answer. Try again later.", { status: 503 });
  }
  if (!site) return new NextResponse("This website is not online.", { status: 404 });
  const file = rootFile(site, path);
  if (file) return file;
  const open = request.method === "GET" && !PRIVATE.test(path);
  return NextResponse.next(open ? { headers: { "X-Site-Cache": "300" } } : undefined);
}
