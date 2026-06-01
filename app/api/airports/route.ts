import { NextResponse } from "next/server";
import { AIRCRAFT, AIRPORTS, ROUTE_PATTERNS, ROUTE_SHORTCUTS } from "@/lib/airlineData";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    airports: Object.values(AIRPORTS),
    aircraft: Object.values(AIRCRAFT),
    routes: ROUTE_PATTERNS,
    shortcuts: ROUTE_SHORTCUTS
  });
}
