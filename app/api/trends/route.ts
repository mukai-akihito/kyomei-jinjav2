import { NextResponse } from "next/server";
import { getTrendSnapshot } from "@/lib/trendService";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getTrendSnapshot();
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
