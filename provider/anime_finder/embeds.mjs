// The anime embed builders of the anime finder: third-party players of one episode in an iframe (embed-first).
// AniSrc, MegaPlay and VidNest take the AniList id — the same id as the anime templates (checked live: the public anime sites use AniList ids).
// country: the flag shown in the server menu (JP: Japanese animation).
// ds_lang: without it the AniSrc player loads the subtitle link that it saved in the browser. That link can be on another
// video server: its pass replaces the pass of the video, all the requests fail and the player reloads without end.
export function buildAnimeEmbeds(question) {
  if (!question || question.kind !== "anime") return [];
  const { anilistId, episode } = question;
  if (!Number.isInteger(anilistId) || anilistId <= 0 || !Number.isInteger(episode) || episode <= 0) return [];
  const audio = question.audio === "dub" ? "dub" : "sub";
  return [{
    server: "AniSrc",
    url: `https://anisrc.ru/embed/anime/${anilistId}/${episode}-${audio}?autoplay=1&autonext=0&ds_lang=en`,
    language: "",
    country: "JP",
  }, {
    server: "MegaPlay",
    url: `https://megaplay.buzz/stream/ani/${anilistId}/${episode}/${audio}`,
    language: "",
    country: "JP",
  }, {
    // A rescue: it opens ads in new tabs. Its videos come from the source of MegaPlay, through its own servers.
    server: "VidNest",
    url: `https://vidnest.fun/animepahe/${anilistId}/${episode}/${audio}`,
    language: "",
    country: "JP",
  }];
}

// MegaPlay does not have all the episodes (often no dub): its page then has the title "Error". Only this clear answer
// is a "no"; an error or a slow answer is null (not known), so the server stays in the list.
// VidNest has the same episodes and its page does not say it: the page of MegaPlay answers for both.
const CHECK_MS = 2500;
const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

/** The page that tells if the player of this embed has the episode, "" when there is none. */
export const embedCheckPage = (url) => (url.startsWith("https://megaplay.buzz/") ? url
  : url.startsWith("https://vidnest.fun/animepahe/") ? url.replace("https://vidnest.fun/animepahe/", "https://megaplay.buzz/stream/ani/") : "");

/** true: the player has the episode · false: it does not · null: not known. page: from embedCheckPage. */
export async function embedHasEpisode(page, fetchPage = fetch) {
  try {
    const answer = await fetchPage(page, {
      headers: { "User-Agent": BROWSER, Referer: "https://megaplay.buzz/" },
      signal: AbortSignal.timeout(CHECK_MS),
    });
    if (answer.status === 404) return false;
    if (!answer.ok) return null;
    const html = await answer.text();
    if (/<title>\s*Error\b/i.test(html)) return false;
    return /<title>\s*File\b/i.test(html) ? true : null;
  } catch {
    return null;
  }
}
