import { permitted } from "@/lib/permitted";
import { fetchMediaPage } from "@/lib/anilist";
import { filterOptions } from "@/lib/endpoints";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    return permitted(await fetchMediaPage(filterOptions(req.nextUrl.searchParams)));
  } catch (error: any) {
    return NextResponse.json(
      { page: 1, perPage: 20, total: 0, hasNextPage: false, results: [], error: error?.message },
      { status: 500 },
    );
  }
}
