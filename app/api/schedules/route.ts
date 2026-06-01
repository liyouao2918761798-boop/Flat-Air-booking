import { NextRequest, NextResponse } from "next/server";
import { listSchedules } from "@/lib/schedules";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  try {
    const result = await listSchedules({
      date1: searchParams.get("date1"),
      date2: searchParams.get("date2"),
      orig: searchParams.get("orig"),
      dest: searchParams.get("dest")
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load schedules.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
