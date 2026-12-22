// ADR-002: only the static build (files in out/ for Cloudflare, one copy for all the blogs). There is one exported page: the
// Worker (TEMPLATES/worker/src/blog.ts) writes the content of each address in it.
// Railway reads this file as text and looks for the export setting (kit-tests/railway-build.test.mjs): the value is in a constant.
const STATIC_OUTPUT = "export";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: STATIC_OUTPUT,
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
