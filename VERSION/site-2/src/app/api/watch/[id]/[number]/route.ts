import { aniListAllowed, getSite } from "@/kit/cms";
import { cleanStreams, replicaEpisode, type Audio } from "@/kit/replicas";
import { anilistQuery, fetchWatchSources } from "@/lib/anilist";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const TITLES = `query ($id: Int) { Media(id: $id, type: ANIME) { id title { romaji english native } } }`;

/** The names of the title: only the formats with their own IDs (aniwatch) search with them. */
async function titlesOf(id: number): Promise<string[]> {
  const data = await anilistQuery<{ Media?: { title?: { romaji?: string; english?: string; native?: string } } }>(TITLES, { id });
  const title = data?.Media?.title ?? {};
  return [title.english, title.romaji].filter((t): t is string => Boolean(t));
}

/** The streams of one episode come from the replicas of this website (our servers, CMS → API links). */
export async function GET(req: NextRequest, context: { params: Promise<{ id: string; number: string }> }) {
  const params = await context.params;
  const anilistId = Number(params.id);
  const number = Number(params.number);
  const audio: Audio = req.nextUrl.searchParams.get("audio") === "dub" ? "dub" : "sub";
  const empty = { streams: [], embeds: [], links: [], subtitles: [], intro: { start: 0, end: 0 }, outro: { start: 0, end: 0 } };
  if (!Number.isInteger(anilistId) || !Number.isInteger(number) || anilistId < 1 || number < 1) {
    return NextResponse.json({ ...empty, error: "Invalid episode" }, { status: 400 });
  }
  const site = await getSite();
  if (!aniListAllowed(site, anilistId)) return NextResponse.json({ ...empty, error: "Not available" }, { status: 404 });
  const [skip, fromReplicas] = await Promise.all([
    fetchWatchSources(anilistId, number).catch(() => empty),
    replicaEpisode({ anilistId, episode: number, audio, titles: () => titlesOf(anilistId) }), // CMS_REPLICAS
  ]);
  // Template adapter: one clean list, without duplicate addresses.
  const clean = cleanStreams(fromReplicas.streams);
  const known = (s?: { start: number; end: number }): s is { start: number; end: number } => !!s && s.end > s.start;
  return NextResponse.json(
    {
      cmsId: anilistId, // the reports send this ID (catalog: anilist)
      audio,
      streams: clean
        .filter((s) => s.type !== "embed")
        .map((s) => ({
          url: s.url, type: s.type, server: s.server, language: s.language, test: false,
          referer: s.headers.Referer ?? "",
          subtitles: s.subtitles.map((sub) => ({ language: sub.language, url: sub.url })),
        })),
      embeds: clean.filter((s) => s.type === "embed").map((s) => ({ url: s.url, server: s.server, language: s.language })),
      links: [],
      subtitles: [],
      // AniSkip first (from the MyAnimeList ID), then the times of the replica.
      // The calls to the replicas, without their addresses: the page shows them in the browser console.
      trace: fromReplicas.trace ?? [],
      intro: known(skip.intro) ? skip.intro : fromReplicas.intro ?? { start: 0, end: 0 },
      outro: known(skip.outro) ? skip.outro : fromReplicas.outro ?? { start: 0, end: 0 },
    },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
