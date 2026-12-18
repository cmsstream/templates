import { aniListAllowed, getSite } from "@/kit/cms";
import { cleanStreams, replicaStreams } from "@/kit/replicas";
import { fetchWatchSources } from "@/lib/anilist";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** The streams of one episode come from the replicas of this website (our servers, CMS → API links). */
export async function GET(_req: NextRequest, context: { params: Promise<{ id: string; number: string }> }) {
  const params = await context.params;
  const anilistId = Number(params.id);
  const number = Number(params.number);
  const empty = { streams: [], embeds: [], links: [], subtitles: [], intro: { start: 0, end: 0 }, outro: { start: 0, end: 0 } };
  if (!Number.isInteger(anilistId) || !Number.isInteger(number) || anilistId < 1 || number < 1) {
    return NextResponse.json({ ...empty, error: "Invalid episode" }, { status: 400 });
  }
  const site = await getSite();
  if (!aniListAllowed(site, anilistId)) return NextResponse.json({ ...empty, error: "Not available" }, { status: 404 });
  const [skip, fromReplicas] = await Promise.all([
    fetchWatchSources(anilistId, number).catch(() => empty),
    replicaStreams(anilistId, number), // CMS_REPLICAS
  ]);
  // Template adapter: one clean list, without duplicate addresses.
  const clean = cleanStreams(fromReplicas);
  return NextResponse.json(
    {
      cmsId: anilistId, // the reports send this ID (catalog: anilist)
      streams: clean
        .filter((s) => s.type !== "embed")
        .map((s) => ({
          url: s.url, type: s.type, server: s.server, language: s.language, test: false,
          subtitles: s.subtitles.map((sub) => ({ language: sub.language, url: sub.url })),
        })),
      embeds: clean.filter((s) => s.type === "embed").map((s) => ({ url: s.url, server: s.server, language: s.language })),
      links: [],
      subtitles: [],
      intro: skip.intro,
      outro: skip.outro,
    },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
