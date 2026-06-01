import { NextRequest, NextResponse } from "next/server";
import { BookingError, cancelBooking, getBookingByReference } from "@/lib/bookings";

export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest, context: { params: Promise<{ reference: string }> }) {
  const { reference } = await context.params;

  try {
    const booking = await getBookingByReference(reference);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    return NextResponse.json(booking);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load booking.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ reference: string }> }) {
  const { reference } = await context.params;

  try {
    const cancelled = await cancelBooking(reference);
    return NextResponse.json({
      cancelled: true,
      booking: cancelled.booking,
      schedule: cancelled.schedule
    });
  } catch (error) {
    const status = error instanceof BookingError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Unable to cancel booking.";
    return NextResponse.json({ error: message }, { status });
  }
}
