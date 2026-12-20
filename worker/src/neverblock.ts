// NeverBlock of ExoClick (https://docs.exoclick.com/publishers/adblock/neverblock), for the visitors with an ad blocker who accepted
// the ads (kit/neverblock.tsx). The CMS gives each website its own path (never_block), thus no filter list has it:
//   /<path>/z?z=1,2       the ads of these zones (only the zones of this website), with pictures and links of this domain
//   /<path>/i/<sig>/<u>   a picture of an ad         /<path>/c/<sig>/<u>   the click of an ad
//   /<path>/d             the ad domain of these days (video ads)
//   /<path>/x/<id>        the code of a popunder with this domain       /<path>/s/<sig>/<u>   a script of this code
// <u> is an address that only this Worker writes: it is signed with CMS_WORKER_KEY.
import type { Site } from "../../kit/cms";
import type { Cache } from "./catalog";

const ZONES = "https://syndication-adblock.exoclick.com/ads-multi.php";
const DOMAINS = "https://ads.exoclick.com/adblock-domains.php";
const DOMAIN_SECONDS = 24 * 3600; // a domain works 6 days, and ExoClick says: keep it 24 hours
const MAX_ZONES = 20; // for one request (ExoClick)
/** The normal ad servers in a code or an address: the domain of these days replaces them. */
const AD_SERVERS = /\b(?:s\.(?:magsrv|pemsrv)|syndication\.(?:exoclick|exosrv|exdynsrv|realsrv))\.com\b/g;

const encoder = new TextEncoder();
const base64 = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromBase64 = (text: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));

async function sign(key: string, text: string) {
  const secret = await crypto.subtle.importKey("raw", encoder.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return base64(new Uint8Array(await crypto.subtle.sign("HMAC", secret, encoder.encode(`neverblock:${text}`)))).slice(0, 22);
}

const json = (data: unknown, control = "no-store") =>
  new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json", "Cache-Control": control } });
const none = (status = 404) => new Response("", { status, headers: { "Cache-Control": "no-store" } });

type Raw = Record<string, unknown>;
type Item = { image: string; url: string; title: string; text: string };
const word = (value: unknown) => (typeof value === "string" || typeof value === "number" ? String(value) : "");
const https = (url: string) => url.replace(/^http:\/\//, "https://");

/** The pictures with a link in the data of a zone: one for a banner, some for a native ad. */
function itemsOf(data: unknown): Item[] {
  if (Array.isArray(data)) return data.flatMap(itemsOf);
  if (!data || typeof data !== "object") return [];
  const d = data as Raw;
  const image = https(word(d.image) || word(d.imgurl)), url = https(word(d.url));
  if (image.startsWith("https://") && url.startsWith("https://")) {
    return [{ image, url, title: word(d.title).slice(0, 120), text: (word(d.description) || word(d.brand)).slice(0, 200) }];
  }
  return Object.values(d).flatMap(itemsOf);
}

async function adDomain(cache: Cache): Promise<string> {
  const key = "https://settings.cache/neverblock-domain";
  const saved = await cache.match(key);
  if (saved) return saved.text();
  try {
    const answer = await fetch(DOMAINS, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8_000) });
    const found = (await answer.json()) as { success?: boolean; domain?: string };
    if (!found.success || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(found.domain ?? "")) return "";
    await cache.put(key, new Response(found.domain, { headers: { "Cache-Control": `public, max-age=${DOMAIN_SECONDS}` } }));
    return found.domain!;
  } catch {
    return "";
  }
}

export async function neverBlock(request: Request, url: URL, site: Site, key: string | undefined, cache: Cache): Promise<Response> {
  const base = `/${site.never_block}`;
  const [, action, first = "", second = ""] = url.pathname.slice(base.length).split("/");
  if (!key) return none();
  const own = async (kind: "i" | "c" | "s", address: string) =>
    `${base}/${kind}/${await sign(key, kind + address)}/${base64(encoder.encode(address))}`;

  if (action === "z") {
    const from = request.headers.get("Sec-Fetch-Site");
    if (from && from !== "same-origin") return none(403);
    const mine = new Set((site.ads ?? []).flatMap((ad) => ad.zone || []));
    const asked = [...new Set((url.searchParams.get("z") ?? "").split(","))].filter((zone) => mine.has(zone)).slice(0, MAX_ZONES);
    if (!asked.length) return json([]);
    const ip = request.headers.get("CF-Connecting-IP") ?? "";
    const query = asked.map((zone, i) => `zones[${i}][idzone]=${zone}`).join("&");
    try {
      const answer = await fetch(`${ZONES}?v=1&${query}&user_ip=${encodeURIComponent(ip)}`, {
        signal: AbortSignal.timeout(8_000),
        headers: {
          "X-Forwarded-For": ip, Referer: `https://${site.host}/`, "User-Agent": request.headers.get("User-Agent") ?? "",
          "Accept-Language": request.headers.get("Accept-Language") ?? "en",
        },
      });
      const zones = ((await answer.json()) as { zones?: Raw[] })?.zones; // a text when ExoClick refuses the zones
      return json(await Promise.all((Array.isArray(zones) ? zones : []).map(async (zone) => {
        const data = (zone.data ?? {}) as Raw;
        return {
          zone: word(zone.idzone), type: word(zone.type), width: Number(data.width) || 0, height: Number(data.height) || 0,
          top: data.v_pos === "top", left: data.h_pos === "left", minutes: Number(data.frequency_period) || 0,
          items: await Promise.all(itemsOf(data).slice(0, 12).map(async (item) =>
            ({ ...item, image: await own("i", item.image), url: await own("c", item.url) }))),
        };
      })));
    } catch {
      return json([]); // no ad now
    }
  }

  if (action === "d") return json({ domain: await adDomain(cache) }, "private, max-age=3600");

  if (action === "x") {
    const ad = (site.ads ?? []).find((item) => String(item.id) === first && item.format === "exoclick.popunder");
    const domain = ad && await adDomain(cache);
    if (!ad || !domain) return none();
    let code = ad.code;
    for (const [whole, address] of ad.code.matchAll(/\bsrc=["'](https:\/\/[^"']+)["']/g)) {
      code = code.replace(whole, `src="${await own("s", address)}"`);
    }
    return new Response(code.replace(AD_SERVERS, domain), {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }

  if (action === "i" || action === "c" || action === "s") {
    let address = "";
    try {
      address = fromBase64(second);
    } catch {
      return none();
    }
    if (!address.startsWith("https://") || first !== await sign(key, action + address)) return none();
    if (action === "c") return new Response(null, { status: 302, headers: { Location: address, "Cache-Control": "no-store" } });
    const saved = await cache.match(url.toString());
    if (saved) return saved;
    try {
      const answer = await fetch(address, { headers: { "User-Agent": request.headers.get("User-Agent") ?? "" }, signal: AbortSignal.timeout(10_000) });
      const type = answer.headers.get("Content-Type") ?? "";
      if (!answer.ok || (action === "i" && !/^(image|video)\//.test(type))) return none();
      const domain = action === "s" ? await adDomain(cache) : "";
      const found = action === "i"
        ? new Response(answer.body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400" } })
        : new Response(domain ? (await answer.text()).replace(AD_SERVERS, domain) : answer.body, {
            headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
      await cache.put(url.toString(), found.clone());
      return found;
    } catch {
      return none();
    }
  }
  return none();
}
