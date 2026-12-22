// Small HTTP client of the adult anime sources: wreq-js sends the requests with the TLS fingerprint of Chrome
// (some of the sites refuse a plain fetch). One session for each source keeps cookies and the connection warm.
// Every request has its own time limit, so one slow site never holds the whole answer.
const DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const sessions = new Map();

async function sessionFor(name) {
  let current = sessions.get(name);
  if (!current) {
    current = import("wreq-js")
      .then(({ createSession }) => createSession({ browser: "chrome_149", os: "windows" }))
      .catch((error) => {
        sessions.delete(name);
        throw error;
      });
    sessions.set(name, current);
  }
  return current;
}

/**
 * get(session, url, options) -> { status, ok, text, headers }
 * session: the name of the source ("hentaiworld", "hentaihaven", "hentaisea", "hentaigasm", "anilist").
 */
export function createHttp() {
  async function get(session, url, { method = "GET", headers = {}, body, timeoutMs = 12_000, referer = "" } = {}) {
    const client = await sessionFor(session);
    const allHeaders = {
      "User-Agent": DEFAULT_UA,
      "Accept-Language": "en-US,en;q=0.9",
      Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      ...(referer ? { Referer: referer } : {}),
      ...headers,
    };
    const work = (async () => {
      const response = await client.fetch(url, {
        method, headers: allHeaders, ...(body !== undefined ? { body } : {}),
      });
      return { status: response.status, ok: response.ok, text: await response.text(), headers: response.headers };
    })();
    let timer;
    try {
      return await Promise.race([
        work,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error(`timeout ${timeoutMs} ms`)), timeoutMs);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }
  return { get };
}
