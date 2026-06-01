import crypto from "node:crypto";
import { ObjectId, type UpdateFilter } from "mongodb";
import { getDb } from "./mongodb";
import { toPublicSchedule } from "./schedules";
import type { BookingDocument, BookingWithSchedule, CreateBookingInput, Passenger, PublicBooking, ScheduleDocument } from "./types";

export class BookingError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "BookingError";
    this.status = status;
  }
}

function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

function cleanName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function makeReference(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `DFA-${datePart}-${randomPart}`;
}

function validateInput(input: CreateBookingInput): { scheduleId: string; passenger: Passenger; seats: number } {
  if (!ObjectId.isValid(input.scheduleId)) {
    throw new BookingError("Invalid schedule selected.", 400);
  }

  const email = normaliseEmail(input.email || "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new BookingError("Enter a valid passenger email address.", 400);
  }

  const firstName = cleanName(input.firstName || "");
  const lastName = cleanName(input.lastName || "");
  if (!firstName || !lastName) {
    throw new BookingError("Passenger first name and last name are required.", 400);
  }

  const seats = Number(input.seats);
  if (!Number.isInteger(seats) || seats < 1 || seats > 6) {
    throw new BookingError("Seats must be a whole number between 1 and 6.", 400);
  }

  return {
    scheduleId: input.scheduleId,
    seats,
    passenger: {
      title: cleanName(input.title || "Mr"),
      firstName,
      lastName,
      gender: input.gender || undefined,
      email
    }
  };
}

function toPublicBooking(booking: BookingDocument, schedule: ScheduleDocument): PublicBooking {
  return {
    reference: booking.reference,
    passenger: booking.passenger,
    seats: booking.seats,
    status: booking.status,
    createdAt: booking.createdAt.toISOString(),
    totalPrice: booking.seats * schedule.price
  };
}

export async function createBooking(input: CreateBookingInput): Promise<BookingWithSchedule> {
  const clean = validateInput(input);
  const db = await getDb();
  const schedules = db.collection<ScheduleDocument>("schedules");
  const scheduleId = new ObjectId(clean.scheduleId);
  const schedule = await schedules.findOne({ _id: scheduleId });

  if (!schedule) {
    throw new BookingError("This scheduled flight could not be found.", 404);
  }

  if (schedule.seatsAvailable < clean.seats) {
    throw new BookingError("This flight does not have enough seats available.", 409);
  }

  const booking: BookingDocument = {
    reference: makeReference(),
    passenger: clean.passenger,
    seats: clean.seats,
    status: "confirmed",
    createdAt: new Date()
  };

  const update = await schedules.updateOne(
    { _id: scheduleId, seatsAvailable: { $gte: clean.seats } },
    {
      $push: { bookings: booking },
      $inc: { seatsAvailable: -clean.seats, seatsBooked: clean.seats },
      $set: { updatedAt: new Date() }
    } as UpdateFilter<ScheduleDocument>
  );

  if (update.modifiedCount !== 1) {
    throw new BookingError("The last available seats were just booked. Please choose another flight.", 409);
  }

  await db.collection("passengers").updateOne(
    { email: clean.passenger.email },
    {
      $set: {
        ...clean.passenger,
        updatedAt: new Date()
      },
      $setOnInsert: {
        createdAt: new Date()
      }
    },
    { upsert: true }
  );

  const created = await getBookingByReference(booking.reference);
  if (!created) {
    throw new BookingError("Booking was created but could not be reloaded.", 500);
  }

  return created;
}

export async function getBookingByReference(reference: string): Promise<BookingWithSchedule | null> {
  const cleanReference = reference.trim().toUpperCase();
  if (!cleanReference) return null;

  const db = await getDb();
  const schedule = await db.collection<ScheduleDocument>("schedules").findOne({
    "bookings.reference": cleanReference
  });

  if (!schedule) return null;
  const booking = schedule.bookings.find((item) => item.reference === cleanReference);
  if (!booking) return null;

  return {
    booking: toPublicBooking(booking, schedule),
    schedule: toPublicSchedule(schedule)
  };
}

export async function cancelBooking(reference: string): Promise<BookingWithSchedule> {
  const existing = await getBookingByReference(reference);
  if (!existing) {
    throw new BookingError("No active booking was found for that reference.", 404);
  }

  const db = await getDb();
  const result = await db.collection<ScheduleDocument>("schedules").updateOne(
    { "bookings.reference": existing.booking.reference },
    {
      $pull: { bookings: { reference: existing.booking.reference } },
      $inc: {
        seatsAvailable: existing.booking.seats,
        seatsBooked: -existing.booking.seats
      },
      $set: { updatedAt: new Date() }
    } as UpdateFilter<ScheduleDocument>
  );

  if (result.modifiedCount !== 1) {
    throw new BookingError("The booking could not be cancelled.", 500);
  }

  return existing;
}

export async function getBookingsForPassenger(email: string): Promise<BookingWithSchedule[]> {
  const cleanEmail = normaliseEmail(email || "");
  if (!cleanEmail) return [];

  const db = await getDb();
  const schedules = await db
    .collection<ScheduleDocument>("schedules")
    .find({ "bookings.passenger.email": cleanEmail })
    .sort({ departureUtc: 1 })
    .toArray();

  const matches: BookingWithSchedule[] = [];
  for (const schedule of schedules) {
    for (const booking of schedule.bookings) {
      if (booking.passenger.email === cleanEmail) {
        matches.push({
          booking: toPublicBooking(booking, schedule),
          schedule: toPublicSchedule(schedule)
        });
      }
    }
  }

  return matches;
}
