import { NextRequest, NextResponse } from "next/server";
import { mondayOnOrBefore, todayIsoDate } from "@/lib/dateTime";
import { seedScheduleWindow } from "@/lib/schedules";

export const dynamic = "force-dynamic";

async function readSecret(request: NextRequest): Promise<string> {
  const headerSecret = request.headers.get("x-seed-secret");
  if (headerSecret) return headerSecret;

  try {
    const body = await request.json();
    return String(body?.secret || "");
  } catch {
    return "";
  }
}

export async function POST(request: NextRequest) {
  const configuredSecret = process.env.SEED_SECRET;
  const suppliedSecret = await readSecret(request);

  if (configuredSecret && suppliedSecret !== configuredSecret) {
    return NextResponse.json({ error: "Invalid seed secret." }, { status: 401 });
  }

  if (process.env.NODE_ENV === "production" && !configuredSecret) {
    return NextResponse.json({ error: "SEED_SECRET must be configured in production." }, { status: 403 });
  }

  try {
    const startDate = process.env.SEED_START_DATE || mondayOnOrBefore(todayIsoDate());
    const weeks = Number(process.env.SEED_WEEKS || 16);
    const result = await seedScheduleWindow(startDate, Number.isFinite(weeks) ? weeks : 16);

    return NextResponse.json({
      ok: true,
      startDate,
      weeks,
      ...result
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to seed database.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
