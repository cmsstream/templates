// Server build only: the catalog keys stay on the server (one program for each website, Railway).
/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true, turbopack: { root: import.meta.dirname } };

export default nextConfig;
