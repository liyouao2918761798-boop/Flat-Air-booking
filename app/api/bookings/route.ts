import { NextRequest, NextResponse } from "next/server";
import { BookingError, createBooking } from "@/lib/bookings";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const booking = await createBooking(body);

    return NextResponse.json({
      ...booking,
      invoiceUrl: `/invoice/${booking.booking.reference}`
    });
  } catch (error) {
    const status = error instanceof BookingError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Unable to create booking.";
    return NextResponse.json({ error: message }, { status });
  }
}
