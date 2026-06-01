import { ObjectId, type Filter } from "mongodb";
import { AIRCRAFT, AIRPORTS, ROUTE_PATTERNS } from "./airlineData";
import { addDays, dayOfWeek, daysBetween, isIsoDate, localToUtc, offsetToString, todayIsoDate, utcToLocalParts } from "./dateTime";
import { getDb } from "./mongodb";
import type { AirportCode, PublicSchedule, RoutePattern, ScheduleDocument } from "./types";

const DEFAULT_SEARCH_DAYS = 35;
const MAX_SEARCH_DAYS = 180;

function makeSchedule(route: RoutePattern, date: string): ScheduleDocument {
  const origin = AIRPORTS[route.origin];
  const destination = AIRPORTS[route.destination];
  const aircraft = AIRCRAFT[route.aircraftCode];
  const departureUtc = localToUtc(date, route.departureTime, origin.offsetMinutes);
  const arrivalUtc = new Date(departureUtc.getTime() + route.durationMinutes * 60 * 1000);
  const arrivalParts = utcToLocalParts(arrivalUtc, destination.offsetMinutes);
  const now = new Date();

  return {
    flightKey: `${route.flightNumber}-${date}`,
    flightNumber: route.flightNumber,
    routeId: route.id,
    serviceName: route.serviceName,
    aircraftCode: aircraft.code,
    aircraftName: aircraft.name,
    capacity: aircraft.capacity,
    origin,
    destination,
    departureUtc,
    arrivalUtc,
    departureLocal: {
      airportCode: origin.code,
      date,
      time: route.departureTime,
      offset: offsetToString(origin.offsetMinutes),
      zoneLabel: origin.zoneLabel
    },
    arrivalLocal: {
      airportCode: destination.code,
      date: arrivalParts.date,
      time: arrivalParts.time,
      offset: offsetToString(destination.offsetMinutes),
      zoneLabel: destination.zoneLabel
    },
    durationMinutes: route.durationMinutes,
    price: route.price,
    currency: "NZD",
    seatsBooked: 0,
    seatsAvailable: aircraft.capacity,
    bookings: [],
    createdAt: now,
    updatedAt: now
  };
}

export function normaliseSearchDates(date1?: string | null, date2?: string | null): { date1: string; date2: string } {
  const start = date1 && isIsoDate(date1) ? date1 : todayIsoDate();
  const end = date2 && isIsoDate(date2) ? date2 : addDays(start, DEFAULT_SEARCH_DAYS);

  if (end < start) {
    return { date1: end, date2: start };
  }

  const distance = daysBetween(start, end);
  if (distance > MAX_SEARCH_DAYS) {
    return { date1: start, date2: addDays(start, MAX_SEARCH_DAYS) };
  }

  return { date1: start, date2: end };
}

export function generateSchedulesBetween(date1: string, date2: string): ScheduleDocument[] {
  const schedules: ScheduleDocument[] = [];
  for (let date = date1; date <= date2; date = addDays(date, 1)) {
    const weekday = dayOfWeek(date);
    for (const route of ROUTE_PATTERNS) {
      if (route.daysOfWeek.includes(weekday)) {
        schedules.push(makeSchedule(route, date));
      }
    }
  }
  return schedules;
}

export async function ensureScheduleIndexes(): Promise<void> {
  const db = await getDb();
  const schedules = db.collection<ScheduleDocument>("schedules");
  await Promise.all([
    schedules.createIndex({ flightKey: 1 }, { unique: true }),
    schedules.createIndex({ "departureLocal.date": 1, "origin.code": 1, "destination.code": 1 }),
    schedules.createIndex({ departureUtc: 1 }),
    schedules.createIndex({ "bookings.reference": 1 }),
    schedules.createIndex({ "bookings.passenger.email": 1 })
  ]);
}

export async function ensureSchedulesForRange(date1: string, date2: string): Promise<number> {
  await ensureScheduleIndexes();
  const db = await getDb();
  const schedules = db.collection<ScheduleDocument>("schedules");
  const generated = generateSchedulesBetween(date1, date2);

  if (generated.length === 0) return 0;

  const operations = generated.map((schedule) => ({
    updateOne: {
      filter: { flightKey: schedule.flightKey },
      update: { $setOnInsert: schedule },
      upsert: true
    }
  }));

  const result = await schedules.bulkWrite(operations, { ordered: false });
  return result.upsertedCount;
}

export async function seedScheduleWindow(startDate: string, weeks: number): Promise<{ generated: number; inserted: number }> {
  const date1 = isIsoDate(startDate) ? startDate : todayIsoDate();
  const date2 = addDays(date1, Math.max(1, weeks) * 7 - 1);
  const generated = generateSchedulesBetween(date1, date2).length;
  const inserted = await ensureSchedulesForRange(date1, date2);
  return { generated, inserted };
}

export function toPublicSchedule(schedule: ScheduleDocument): PublicSchedule {
  return {
    id: schedule._id?.toString() || "",
    flightKey: schedule.flightKey,
    flightNumber: schedule.flightNumber,
    routeId: schedule.routeId,
    serviceName: schedule.serviceName,
    aircraftCode: schedule.aircraftCode,
    aircraftName: schedule.aircraftName,
    capacity: schedule.capacity,
    origin: schedule.origin,
    destination: schedule.destination,
    departureUtc: schedule.departureUtc.toISOString(),
    arrivalUtc: schedule.arrivalUtc.toISOString(),
    departureLocal: schedule.departureLocal,
    arrivalLocal: schedule.arrivalLocal,
    durationMinutes: schedule.durationMinutes,
    price: schedule.price,
    currency: schedule.currency,
    seatsBooked: schedule.seatsBooked,
    seatsAvailable: schedule.seatsAvailable
  };
}

export async function listSchedules(options: {
  date1?: string | null;
  date2?: string | null;
  orig?: string | null;
  dest?: string | null;
}): Promise<{ schedules: PublicSchedule[]; date1: string; date2: string }> {
  const { date1, date2 } = normaliseSearchDates(options.date1, options.date2);
  await ensureSchedulesForRange(date1, date2);

  const query: Record<string, unknown> = {
    "departureLocal.date": { $gte: date1, $lte: date2 }
  };

  if (options.orig && options.orig !== "ANY") {
    query["origin.code"] = options.orig as AirportCode;
  }

  if (options.dest && options.dest !== "ANY") {
    query["destination.code"] = options.dest as AirportCode;
  }

  const db = await getDb();
  const docs = await db
    .collection<ScheduleDocument>("schedules")
    .find(query as Filter<ScheduleDocument>, { projection: { bookings: 0 } })
    .sort({ departureUtc: 1 })
    .limit(150)
    .toArray();

  return {
    schedules: docs.map(toPublicSchedule),
    date1,
    date2
  };
}

export async function getScheduleById(scheduleId: string): Promise<PublicSchedule | null> {
  if (!ObjectId.isValid(scheduleId)) return null;
  const db = await getDb();
  const schedule = await db.collection<ScheduleDocument>("schedules").findOne({ _id: new ObjectId(scheduleId) });
  return schedule ? toPublicSchedule(schedule) : null;
}
