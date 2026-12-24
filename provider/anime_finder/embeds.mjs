// The anime embed builders of the anime finder: third-party players of one episode in an iframe (embed-first).
// AniSrc takes the AniList id — the same id as the anime templates (checked live: the public anime sites use AniList ids).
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
  }];
}
