// One picture of the manga API with the clearance cookie and the User-Agent of the browser that got it.
// wreq-js sends it with the TLS fingerprint of Chrome (the same job as curl_cffi in the old Python media service).
const DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Returns { status, kind (Content-Type), body (Buffer) }. */
export async function fetchPicture({ apiBase, path, state = {}, proxy = "", browser = "chrome_149", os = "windows" }) {
  const { createSession } = await import("wreq-js");
  const base = String(apiBase).replace(/\/+$/, "");
  const headers = {
    Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    Referer: `${base}/`,
    "User-Agent": state.user_agent || DEFAULT_UA,
  };
  const session = await createSession({ browser, os, ...(proxy ? { proxy } : {}) });
  try {
    for (const [name, value] of Object.entries(state.cookies || {})) session.setCookie(name, String(value), base);
    const answer = await session.fetch(`${base}${path}`, { headers });
    const kind = answer.headers.get("content-type") || "";
    const body = Buffer.from(await answer.arrayBuffer());
    return { status: answer.status, kind, body };
  } finally {
    try {
      await session.close();
    } catch {
      // ignore
    }
  }
}
