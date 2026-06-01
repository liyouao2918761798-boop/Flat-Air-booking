import { NextRequest, NextResponse } from "next/server";
import { getBookingsForPassenger } from "@/lib/bookings";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email") || "";

  try {
    const bookings = await getBookingsForPassenger(email);
    return NextResponse.json({ bookings });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load passenger bookings.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
