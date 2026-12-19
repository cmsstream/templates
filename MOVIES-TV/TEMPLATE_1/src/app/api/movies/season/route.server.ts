import { NextResponse, type NextRequest } from "next/server";
import { season } from "@/catalog";
import { getSite } from "@/kit/cms";

/** The episodes of one season, for the season select of the title and the player. */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const number = Number(request.nextUrl.searchParams.get("n"));
  if (!/^tv-\d{1,9}$/.test(id) || !Number.isInteger(number) || number < 1 || number > 99) {
    return NextResponse.json({ error: "bad" }, { status: 400 });
  }
  try {
    const units = await season(await getSite(), id, number);
    return NextResponse.json({ units }, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch {
    return NextResponse.json({ error: "down" }, { status: 503 });
  }
}
