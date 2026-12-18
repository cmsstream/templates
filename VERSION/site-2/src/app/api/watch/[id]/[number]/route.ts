import { aniListAllowed, getSite, streams, titleByAniList } from "@/kit/cms";
import { cleanStreams, replicaStreams, type CleanStream } from "@/kit/replicas";
import { fetchWatchSources } from "@/lib/anilist";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** The streams of one episode come from the CMS. The CMS chooses the licensed sources and removes banned addresses. */
export async function GET(req: NextRequest, context: { params: Promise<{ id: string; number: string }> }) {
  const params = await context.params;
  const anilistId = Number(params.id);
  const number = Number(params.number);
  const empty = { streams: [], embeds: [], links: [], subtitles: [], intro: { start: 0, end: 0 }, outro: { start: 0, end: 0 } };
  if (!Number.isInteger(anilistId) || !Number.isInteger(number) || anilistId < 1 || number < 1) {
    return NextResponse.json({ ...empty, error: "Invalid episode" }, { status: 400 });
  }
  const site = await getSite();
  if (!aniListAllowed(site, anilistId)) return NextResponse.json({ ...empty, error: "Not available" }, { status: 404 });
  const title = await titleByAniList(site, anilistId);
  if (!title) return NextResponse.json({ ...empty, error: "Not available" }, { status: 404 });
  const [found, skip, fromReplicas] = await Promise.all([
    streams(site, title.id, number, req.nextUrl.searchParams.get("language")?.slice(0, 10) ?? ""),
    fetchWatchSources(anilistId, number).catch(() => empty),
    replicaStreams(anilistId, number), // the replicas available for this version (CMS_REPLICAS)
  ]);
  const list = found?.streams ?? [];
  const tests = new Set(list.filter((s) => s.test).map((s) => s.url));
  const fromCms: (CleanStream | null)[] = list
    .filter((s) => s.format !== "link")
    .map((s, i) => ({
      url: s.url, type: s.format as CleanStream["type"], quality: s.quality ?? "", language: s.language, origin: "CMS",
      server: s.server || (s.test ? "Sample" : `Server ${i + 1}`),
      subtitles: (s.subtitles ?? []).map((sub) => ({ url: sub.url, language: sub.language, label: sub.language })),
    }));
  // Template adapter: one clean list, without duplicate addresses (the CMS first, then the replicas).
  const clean = cleanStreams([...fromCms, ...fromReplicas]);
  return NextResponse.json(
    {
      cmsId: title.id,
      streams: clean
        .filter((s) => s.type !== "embed")
        .map((s) => ({
          url: s.url, type: s.type, server: s.server, language: s.language, test: tests.has(s.url),
          subtitles: s.subtitles.map((sub) => ({ language: sub.language, url: sub.url })),
        })),
      embeds: clean.filter((s) => s.type === "embed").map((s) => ({ url: s.url, server: s.server, language: s.language })),
      links: list.filter((s) => s.format === "link").map((s) => ({ url: s.url, server: s.server || "Link", language: s.language })),
      subtitles: [],
      intro: skip.intro,
      outro: skip.outro,
    },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
