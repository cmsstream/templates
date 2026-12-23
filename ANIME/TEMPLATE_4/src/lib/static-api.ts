// Static build (ADR-002): the /api/... calls of the query hooks run in the browser, with the same AniList code and
// the same CMS rules as the server routes. lib/api.ts uses this adapter only when NEXT_PUBLIC_STATIC=1.
import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import {
  fetchAnimeInfo, fetchEpisodes, fetchMediaPage, fetchReviews, fetchSchedule, fetchSpotlight, fetchSuggestions,
} from "@/lib/anilist";
import type { Site } from "@/kit/cms";
import { filterOptions } from "@/lib/endpoints";
import { forSite, SiteRefusal } from "@/lib/site-filter";
import { loadSite } from "@/lib/static-site";

const NOT_FOUND = new SiteRefusal(404, "Anime not found");

/** The streams of an episode from the proxy Workers of the website (CMS → PROXY → Cloudflare accounts).
 *  Without direct: the embeds of the provider at once; with direct=true: the direct streams (signed /proxy links). */
async function loadWatch(site: Site, anilistId: number, number: number, audio: string, direct = false) {
  const empty = {
    cmsId: anilistId, audio, streams: [], embeds: [], links: [], subtitles: [],
    intro: { start: 0, end: 0 }, outro: { start: 0, end: 0 }, trace: [],
  };
  const workers = (site.proxy_workers ?? []).map((url) => url.replace(/\/+$/, "")).filter(Boolean);
  if (!workers.length) {
    return {
      ...empty,
      trace: [{ replica: "-", format: "-", note: "no video source: select a Cloudflare account in PROXY (CMS) and publish" }],
    };
  }
  const start = (anilistId + number) % workers.length;
  let problem = "";
  let last = empty;
  for (let i = 0; i < workers.length; i++) {
    const worker = workers[(start + i) % workers.length];
    try {
      const answer = await fetch(`${worker}/watch/${anilistId}/${number}?audio=${audio}${direct ? "&direct=1" : ""}`, {
        signal: AbortSignal.timeout(30_000),
        cache: "no-store",
      });
      if (!answer.ok) {
        problem = `HTTP ${answer.status}`;
        continue;
      }
      const data = await answer.json();
      last = data;
      if ((Array.isArray(data?.embeds) && data.embeds.length) || (Array.isArray(data?.streams) && data.streams.length)) return data;
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
    }
  }
  return last.streams?.length || !problem
    ? last
    : { ...empty, trace: [{ replica: "-", format: "-", note: `proxy Worker: ${problem}` }] };
}
const num = (value: string | null, fallback: number) => Number(value) || fallback;
const pageOf = (q: URLSearchParams, perPage = 20) => ({
  page: num(q.get("page"), 1), perPage: num(q.get("per_page") || q.get("perPage"), perPage),
});

/** The same answers as app/api/<path>/route.server.ts. */
const ROUTES: [RegExp, (m: RegExpMatchArray, q: URLSearchParams) => Promise<unknown>][] = [
  [/^\/trending$/, (_m, q) => fetchMediaPage({ ...pageOf(q), sort: ["TRENDING_DESC", "POPULARITY_DESC"] })],
  [/^\/popular$/, (_m, q) => fetchMediaPage({ ...pageOf(q), sort: ["POPULARITY_DESC"] })],
  [/^\/recent$/, (_m, q) => fetchMediaPage({ ...pageOf(q), status: "RELEASING", sort: ["UPDATED_AT_DESC", "POPULARITY_DESC"] })],
  [/^\/upcoming$/, (_m, q) => fetchMediaPage({ ...pageOf(q), status: "NOT_YET_RELEASED", sort: ["POPULARITY_DESC"] })],
  [/^\/search$/, (_m, q) => {
    const query = (q.get("query") || q.get("q") || "").trim();
    return fetchMediaPage({ ...pageOf(q), search: query || undefined, sort: query ? ["SEARCH_MATCH", "POPULARITY_DESC"] : ["POPULARITY_DESC"] });
  }],
  [/^\/filter$/, (_m, q) => fetchMediaPage(filterOptions(q))],
  [/^\/spotlight$/, () => fetchSpotlight()],
  [/^\/schedule$/, (_m, q) => fetchSchedule(q.get("date") || undefined, num(q.get("page"), 1), num(q.get("per_page") || q.get("perPage"), 25))],
  [/^\/suggestions$/, (_m, q) => fetchSuggestions(q.get("query") || q.get("q") || "")],
  [/^\/info\/(\d+)$/, async (m) => (await fetchAnimeInfo(Number(m[1]))) ?? Promise.reject(NOT_FOUND)],
  [/^\/episodes\/(\d+)$/, async (m) => ({ id: Number(m[1]), title: true, ...(await fetchEpisodes(Number(m[1]), await loadSite())) })],
  [/^\/reviews\/(\d+)$/, (m) => fetchReviews(Number(m[1]))],
  // Videos: the browser asks the proxy Workers of the website (CMS → PROXY). The Workers ask the finder and sign
  // the links of the video pieces: the browser never receives a secret.
  [/^\/watch\/(\d+)\/(\d+)$/, async (m, q) =>
    loadWatch(await loadSite(), Number(m[1]), Number(m[2]), q.get("audio") === "dub" ? "dub" : "sub", q.get("direct") === "1")],
];

function answer(config: InternalAxiosRequestConfig, status: number, data: unknown): AxiosResponse {
  return { data, status, statusText: String(status), headers: {}, config, request: {} };
}

export const staticAdapter: AxiosAdapter = async (config) => {
  const url = new URL(config.url ?? "", "https://static.local/");
  for (const [key, value] of Object.entries(config.params ?? {})) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  const path = url.pathname.replace(/^\/api/, "");
  const route = ROUTES.find(([pattern]) => pattern.test(path));
  try {
    if (!route) throw new SiteRefusal(404, `No static answer for ${path}`);
    const data = await route[1](path.match(route[0])!, url.searchParams);
    return answer(config, 200, forSite(await loadSite(), data));
  } catch (error) {
    const status = error instanceof SiteRefusal ? error.status : 500;
    const response = answer(config, status, { error: error instanceof Error ? error.message : String(error) });
    throw new AxiosError(response.data.error, String(status), config, null, response);
  }
};
