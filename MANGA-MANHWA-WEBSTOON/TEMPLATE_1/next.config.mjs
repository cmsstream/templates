// ADR-002: two builds of the same template (the same way as the Anime templates).
//   server (default): `npm run build`        - one program for each website (Railway). The catalog keys stay on the server.
//   static:           `npm run build:static` - files in out/ for Cloudflare, one copy for all websites. The catalog keys
//                                              stay in the Worker (TEMPLATES/worker/src/keyed.ts).
// Files that only one build uses end with .server.ts(x) or .static.ts(x). Other files are shared.
const STATIC = process.env.STATIC === "1";
// Railway (Railpack) searches this file for the text of the static export setting, also inside a condition, and then
// looks for out/ after a server build. Keep the value in a constant, never next to the key.
const STATIC_OUTPUT = "export";
const ext = (mode) => [`${mode}.tsx`, `${mode}.ts`, "tsx", "ts"];
// The static build replaces the code that needs a server.
const ALIASES = {
  "@/components/link": "./src/components/static-link.tsx",
  "@/lib/server-only": "./src/lib/static-empty.ts",
  "@/kit/cms": "./src/lib/static-cms.ts",
  "@/kit/replicas": "./src/lib/static-replicas.ts",
  "@/lib/load-suggest": "./src/lib/load-suggest-static.ts",
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ext(STATIC ? "static" : "server"),
  // Static build: the browser asks AniList through the Worker of its own domain (one shared cache).
  env: {
    NEXT_PUBLIC_STATIC: STATIC ? "1" : "", NEXT_PUBLIC_CMS_URL: process.env.CMS_URL ?? "",
    ...(STATIC && { ANILIST_TEST_URL: "/_anilist" }),
  },
  turbopack: { root: import.meta.dirname, ...(STATIC && { resolveAlias: ALIASES }) },
  ...(STATIC && { output: STATIC_OUTPUT, trailingSlash: false }),
};

export default nextConfig;
