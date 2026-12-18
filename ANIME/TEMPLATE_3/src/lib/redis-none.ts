// The static build (ADR-002) has no server and no Redis: next.config.mjs uses this file for "@/lib/redis".
// The cache of the AniList answers is then the memory of the page, the browser and Cloudflare.
export async function redisGet(_key: string): Promise<string | null> {
  return null;
}
export async function redisSet(_key: string, _value: string, _ttlMs?: number): Promise<boolean> {
  return false;
}
export async function redisDel(..._keys: string[]): Promise<void> {}
export async function redisKeys(_pattern: string): Promise<string[]> {
  return [];
}
export function isRedisConfigured(): boolean {
  return false;
}
