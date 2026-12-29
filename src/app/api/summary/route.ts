import { NextResponse } from "next/server";
import { getAggregatedSummary } from "@/lib/integrations/providers";

export async function GET() {
  const data = await getAggregatedSummary();

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
