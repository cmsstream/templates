// Static build (ADR-002): next.config.mjs uses this file for "@/kit/replicas". The browser asks the Worker of this domain
// (TEMPLATES/worker/src/keyed.ts), which calls the porn_worker. The Worker adds the real key: here there is none, only a word to fill its place.
export const replicasFromEnv = () =>
  ["porn"].map((format) => ({ name: format, format, url: `/_catalog/${format}`, key: "worker" }));
