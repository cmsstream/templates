// Static build (ADR-002): next.config.mjs uses this file for "@/lib/server-only". The catalog code runs in the browser there;
// the keys stay in the Worker (lib/static-replicas.ts).
export {};
