import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, "..");

loadEnv(".env");
loadEnv(".env.local", true);

const AIRPORTS = {
  NZNE: { code: "NZNE", name: "Dairy Flat Airport", city: "Dairy Flat", country: "New Zealand", offsetMinutes: 720, zoneLabel: "GMT+12" },
  YSSY: { code: "YSSY", name: "Sydney Kingsford Smith Airport", city: "Sydney", country: "Australia", offsetMinutes: 600, zoneLabel: "GMT+10" },
  NZRO: { code: "NZRO", name: "Rotorua Airport", city: "Rotorua", country: "New Zealand", offsetMinutes: 720, zoneLabel: "GMT+12" },
  NZGB: { code: "NZGB", name: "Claris Airport", city: "Great Barrier Island", country: "New Zealand", offsetMinutes: 720, zoneLabel: "GMT+12" },
  NZCI: { code: "NZCI", name: "Tuuta Airport", city: "Chatham Islands", country: "New Zealand", offsetMinutes: 765, zoneLabel: "GMT+12:45" },
  NZTL: { code: "NZTL", name: "Lake Tekapo Airport", city: "Lake Tekapo", country: "New Zealand", offsetMinutes: 720, zoneLabel: "GMT+12" }
};

const AIRCRAFT = {
  SJ30I: { code: "SJ30I", name: "SyberJet SJ30i", capacity: 6 },
  CIRRUS_ONE: { code: "CIRRUS_ONE", name: "Cirrus Vision SF50", capacity: 4 },
  CIRRUS_TWO: { code: "CIRRUS_TWO", name: "Cirrus Vision SF50", capacity: 4 },
  HONDA_ONE: { code: "HONDA_ONE", name: "HondaJet Elite", capacity: 5 },
  HONDA_TWO: { code: "HONDA_TWO", name: "HondaJet Elite", capacity: 5 }
};

const ROUTES = [
  ["prestige-sydney-out", "DFA101", "NZNE", "YSSY", "SJ30I", [5], "10:30", 225, 690, "Sydney prestige outbound"],
  ["prestige-sydney-return", "DFA102", "YSSY", "NZNE", "SJ30I", [0], "15:00", 200, 690, "Sydney prestige return"],
  ["rotorua-morning-out", "DFA201", "NZNE", "NZRO", "CIRRUS_ONE", [1, 2, 3, 4, 5], "07:20", 40, 149, "Rotorua morning shuttle"],
  ["rotorua-morning-return", "DFA202", "NZRO", "NZNE", "CIRRUS_ONE", [1, 2, 3, 4, 5], "08:45", 40, 149, "Rotorua morning return"],
  ["rotorua-evening-out", "DFA203", "NZNE", "NZRO", "CIRRUS_ONE", [1, 2, 3, 4, 5], "16:35", 40, 169, "Rotorua evening shuttle"],
  ["rotorua-evening-return", "DFA204", "NZRO", "NZNE", "CIRRUS_ONE", [1, 2, 3, 4, 5], "18:00", 40, 169, "Rotorua evening return"],
  ["great-barrier-out", "DFA301", "NZNE", "NZGB", "CIRRUS_TWO", [1, 3, 5], "09:30", 35, 129, "Great Barrier outbound"],
  ["great-barrier-return", "DFA302", "NZGB", "NZNE", "CIRRUS_TWO", [2, 4, 6], "10:30", 35, 129, "Great Barrier return"],
  ["chatham-out", "DFA401", "NZNE", "NZCI", "HONDA_ONE", [2, 5], "08:15", 130, 349, "Chatham Islands outbound"],
  ["chatham-return", "DFA402", "NZCI", "NZNE", "HONDA_ONE", [3, 6], "13:00", 150, 349, "Chatham Islands return"],
  ["tekapo-out", "DFA501", "NZNE", "NZTL", "HONDA_TWO", [1], "11:00", 95, 229, "Lake Tekapo outbound"],
  ["tekapo-return", "DFA502", "NZTL", "NZNE", "HONDA_TWO", [2], "13:15", 95, 229, "Lake Tekapo return"]
].map(([id, flightNumber, origin, destination, aircraftCode, daysOfWeek, departureTime, durationMinutes, price, serviceName]) => ({
  id,
  flightNumber,
  origin,
  destination,
  aircraftCode,
  daysOfWeek,
  departureTime,
  durationMinutes,
  price,
  serviceName
}));

function loadEnv(fileName, override = false) {
  const filePath = path.join(rootDir, fileName);
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
    if (override || !process.env[key]) process.env[key] = value;
  }
}

function addDays(date, days) {
  const next = new Date(`${date}T00:00:00.000Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

function dayOfWeek(date) {
  return new Date(`${date}T00:00:00.000Z`).getUTCDay();
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function mondayOnOrBefore(date) {
  const weekday = dayOfWeek(date);
  const delta = weekday === 0 ? -6 : 1 - weekday;
  return addDays(date, delta);
}

function offsetToString(offsetMinutes) {
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absolute = Math.abs(offsetMinutes);
  return `${sign}${String(Math.floor(absolute / 60)).padStart(2, "0")}:${String(absolute % 60).padStart(2, "0")}`;
}

function localToUtc(date, time, offsetMinutes) {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hours, minutes) - offsetMinutes * 60 * 1000);
}

function utcToLocalParts(utcDate, offsetMinutes) {
  const shifted = new Date(utcDate.getTime() + offsetMinutes * 60 * 1000);
  return { date: shifted.toISOString().slice(0, 10), time: shifted.toISOString().slice(11, 16) };
}

function makeSchedule(route, date) {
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

function generateSchedules(startDate, weeks) {
  const endDate = addDays(startDate, weeks * 7 - 1);
  const schedules = [];
  for (let date = startDate; date <= endDate; date = addDays(date, 1)) {
    const weekday = dayOfWeek(date);
    for (const route of ROUTES) {
      if (route.daysOfWeek.includes(weekday)) schedules.push(makeSchedule(route, date));
    }
  }
  return schedules;
}

function readPassengers() {
  const csvPath = path.join(rootDir, "data", "randomnames.csv");
  if (!fs.existsSync(csvPath)) return [];
  return fs
    .readFileSync(csvPath, "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(","))
    .filter((row) => row.length >= 6)
    .map(([sourceId, title, firstName, lastName, gender, email]) => ({
      sourceId,
      title,
      firstName,
      lastName,
      gender,
      email: email.toLowerCase(),
      createdAt: new Date(),
      updatedAt: new Date()
    }));
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Copy .env.example to .env.local and add your MongoDB Atlas URI.");
  }

  const dbName = process.env.MONGODB_DB || "dairy_flat_air";
  const startDate = process.env.SEED_START_DATE || mondayOnOrBefore(todayIsoDate());
  const weeks = Number(process.env.SEED_WEEKS || 16);
  const schedules = generateSchedules(startDate, Number.isFinite(weeks) ? weeks : 16);
  const passengers = readPassengers();

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);

  await db.collection("schedules").createIndex({ flightKey: 1 }, { unique: true });
  await db.collection("schedules").createIndex({ "departureLocal.date": 1, "origin.code": 1, "destination.code": 1 });
  await db.collection("schedules").createIndex({ "bookings.reference": 1 });
  await db.collection("schedules").createIndex({ "bookings.passenger.email": 1 });
  await db.collection("passengers").createIndex({ email: 1 }, { unique: true });

  const scheduleOps = schedules.map((schedule) => ({
    updateOne: {
      filter: { flightKey: schedule.flightKey },
      update: { $setOnInsert: schedule },
      upsert: true
    }
  }));

  const passengerOps = passengers.map((passenger) => ({
    updateOne: {
      filter: { email: passenger.email },
      update: { $set: passenger },
      upsert: true
    }
  }));

  const scheduleResult = scheduleOps.length ? await db.collection("schedules").bulkWrite(scheduleOps, { ordered: false }) : { upsertedCount: 0 };
  const passengerResult = passengerOps.length ? await db.collection("passengers").bulkWrite(passengerOps, { ordered: false }) : { upsertedCount: 0 };

  console.log(`Seeded ${scheduleResult.upsertedCount} new schedules from ${schedules.length} generated legs.`);
  console.log(`Seeded or updated ${passengers.length} passengers; ${passengerResult.upsertedCount || 0} were new.`);
  console.log(`Database: ${dbName}`);

  await client.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
