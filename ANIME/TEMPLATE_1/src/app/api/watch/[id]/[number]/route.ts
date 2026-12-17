import { aniListAllowed, getSite, streams, titleByAniList } from "@/kit/cms";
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
  const [found, skip] = await Promise.all([
    streams(site, title.id, number, req.nextUrl.searchParams.get("language")?.slice(0, 10) ?? ""),
    fetchWatchSources(anilistId, number).catch(() => empty),
  ]);
  const list = found?.streams ?? [];
  return NextResponse.json(
    {
      cmsId: title.id,
      streams: list
        .filter((s) => s.format === "hls" || s.format === "mp4")
        .map((s, i) => ({
          url: s.url, type: s.format, server: s.server || (s.test ? "Sample" : `Server ${i + 1}`), language: s.language,
          test: s.test, subtitles: (s.subtitles ?? []).map((sub) => ({ language: sub.language, url: sub.url })),
        })),
      embeds: list.filter((s) => s.format === "embed").map((s) => ({ url: s.url, server: s.server || "Player", language: s.language })),
      links: list.filter((s) => s.format === "link").map((s) => ({ url: s.url, server: s.server || "Link", language: s.language })),
      subtitles: [],
      intro: skip.intro,
      outro: skip.outro,
    },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
