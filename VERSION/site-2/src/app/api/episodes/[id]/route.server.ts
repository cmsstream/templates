import { fetchEpisodes } from "@/lib/anilist";
import { permitted } from "@/lib/permitted";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid anime ID" }, { status: 400 });
  try {
    return permitted({ id, title: true, ...(await fetchEpisodes(id)) });
  } catch {
    return NextResponse.json({ error: "The episodes do not load." }, { status: 503 });
  }
}
