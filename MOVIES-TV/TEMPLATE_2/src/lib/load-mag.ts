/** One still of a country (code of 2 letters), from the program of the website. The static build uses load-mag-static.ts. */
export async function loadMag(code: string): Promise<{ src: string; name: string } | null> {
  const found = await fetch(`/api/mag?country=${code}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return found ?? null;
}
