import { NextResponse, type NextRequest } from "next/server";
import { list } from "@/catalog";
import { getSite } from "@/kit/cms";

/** One still of a country, for the country list of the home page: the most popular film of that country. */
export async function GET(request: NextRequest) {
  const code = (request.nextUrl.searchParams.get("country") ?? "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return NextResponse.json({ error: "bad" }, { status: 400 });
  try {
    const page = await list(await getSite(), { country: code, kind: "MOVIE", sort: "popular" });
    const found = page.items.find((t) => t.banner);
    return NextResponse.json({ src: found?.banner ?? "", name: found?.name ?? "" }, { headers: { "Cache-Control": "public, max-age=3600" } });
  } catch {
    return NextResponse.json({ src: "", name: "" }, { status: 503 });
  }
}
