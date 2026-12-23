// ADR-002: two builds of the same template.
//   server (default): `npm run build`        - one program for each website (Railway), as before.
//   static:           `npm run build:static` - files in out/ for Cloudflare, one copy for all websites.
// Files that only one build uses end with .server.ts(x) or .static.ts(x). Other files are shared.
const STATIC = process.env.STATIC === "1";
// Railway (Railpack) searches this file for the text of the static export setting, also inside a condition, and then
// looks for out/ after a server build. Keep the value in a constant, never next to the key.
const STATIC_OUTPUT = "export";
const ext = (mode) => [`${mode}.tsx`, `${mode}.ts`, "tsx", "ts"];
const file = (path) => new URL(path, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
// Each build replaces the code of the other build by an empty file.
const ALIASES = STATIC
  ? {
      "@/lib/redis": "./src/lib/redis-none.ts", // the browser has no Redis: the cache is the browser and Cloudflare
      "@/kit/replicas": "./src/lib/static-replicas.ts", // no keys in the browser: the Worker adds them
    }
  : { "@/lib/static-api": "./src/lib/static-api-none.ts" }; // no AniList code in the browser of the server build

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ext(STATIC ? "static" : "server"),
  env: { NEXT_PUBLIC_STATIC: STATIC ? "1" : "", NEXT_PUBLIC_CMS_URL: process.env.CMS_URL ?? "" },
  images: {
    unoptimized: STATIC, // no image server in the static build
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  turbopack: { resolveAlias: ALIASES },
  webpack: (config) => {
    for (const [name, path] of Object.entries(ALIASES)) config.resolve.alias[name] = file(path);
    return config;
  },
  ...(STATIC && { output: STATIC_OUTPUT, trailingSlash: false }),
};

export default nextConfig;
