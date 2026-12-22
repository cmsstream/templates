// Embeds of the adult anime finder. No general third-party iframe player of adult anime accepts a plain embed
// without its own popups and overlays, so the answer has only the direct streams of the sources (hentai_finder).
// The function stays so this finder answers with the same shape as movie_finder and anime_finder.
export function buildAdultEmbeds(question) {
  if (!question || question.kind !== "anime_adult") return [];
  const { anilistId, episode } = question;
  if (!Number.isInteger(anilistId) || anilistId <= 0 || !Number.isInteger(episode) || episode <= 0) return [];
  return [];
}
