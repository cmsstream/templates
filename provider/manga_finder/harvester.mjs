// Gets the Cloudflare clearance cookie of the manga API with a real browser (Playwright + Chromium).
// The chapter pictures are behind a Cloudflare Managed Challenge: a plain HTTP client cannot pass it, an <img>
// cannot either. A browser must run the challenge script once. This opens the API in headless Chromium, waits until
// the challenge clears and returns the cookies (cf_clearance, __cf_bm, ...) and the User-Agent of that browser. The
// fetcher (fetch.mjs) reuses them from the same address and with the same User-Agent: Cloudflare binds the clearance
// cookie to them. Playwright is imported here: the unit tests of the HTTP side need no browser.
const CHALLENGE_TITLE = "just a moment";

export async function harvest(apiBase, { timeout = 60, proxy = "" } = {}) {
  const { chromium } = await import("playwright");
  const launch = {
    headless: true,
    args: ["--disable-blink-features=AutomationControlled", "--disable-dev-shm-usage", "--no-sandbox"],
  };
  if (proxy) launch.proxy = { server: proxy };
  const browser = await chromium.launch(launch);
  try {
    const context = await browser.newContext({
      locale: "en-US", timezoneId: "UTC", viewport: { width: 1366, height: 768 },
    });
    await context.addInitScript("Object.defineProperty(navigator, 'webdriver', { get: () => undefined })");
    const page = await context.newPage();
    const root = String(apiBase).replace(/\/+$/, "");
    await page.goto(`${root}/`, { waitUntil: "domcontentloaded", timeout: Math.round(timeout * 1000) });
    const deadline = Date.now() + timeout * 1000;
    while (Date.now() < deadline) {
      const cookies = await context.cookies();
      const names = new Set(cookies.map((cookie) => cookie.name));
      const title = (await page.title()).trim().toLowerCase();
      if (names.has("cf_clearance") && !title.includes(CHALLENGE_TITLE)) {
        return {
          cookies: Object.fromEntries(cookies.map((cookie) => [cookie.name, cookie.value])),
          user_agent: await page.evaluate(() => navigator.userAgent),
          obtained_at: Date.now() / 1000,
          address: root,
        };
      }
      await page.waitForTimeout(1000);
    }
    throw new Error("the challenge did not clear in time");
  } finally {
    await browser.close();
  }
}
