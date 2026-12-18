import { fetchReviews } from "@/lib/anilist";
import { permitted } from "@/lib/permitted";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ reviews: [] }, { status: 400 });
  try {
    return permitted(await fetchReviews(id)); // 404 for a title that the admin hid
  } catch {
    return NextResponse.json({ reviews: [] }, { status: 503 });
  }
}
