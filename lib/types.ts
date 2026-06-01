import type { ObjectId } from "mongodb";

export type AirportCode = "NZNE" | "YSSY" | "NZRO" | "NZGB" | "NZCI" | "NZTL";

export interface Airport {
  code: AirportCode;
  name: string;
  city: string;
  country: string;
  offsetMinutes: number;
  zoneLabel: string;
}

export interface Aircraft {
  code: string;
  name: string;
  capacity: number;
}

export interface RoutePattern {
  id: string;
  flightNumber: string;
  origin: AirportCode;
  destination: AirportCode;
  aircraftCode: string;
  daysOfWeek: number[];
  departureTime: string;
  durationMinutes: number;
  price: number;
  serviceName: string;
}

export interface LocalDateTime {
  airportCode: AirportCode;
  date: string;
  time: string;
  offset: string;
  zoneLabel: string;
}

export interface Passenger {
  title: string;
  firstName: string;
  lastName: string;
  gender?: string;
  email: string;
}

export interface BookingDocument {
  reference: string;
  passenger: Passenger;
  seats: number;
  status: "confirmed";
  createdAt: Date;
}

export interface ScheduleDocument {
  _id?: ObjectId;
  flightKey: string;
  flightNumber: string;
  routeId: string;
  serviceName: string;
  aircraftCode: string;
  aircraftName: string;
  capacity: number;
  origin: Airport;
  destination: Airport;
  departureUtc: Date;
  arrivalUtc: Date;
  departureLocal: LocalDateTime;
  arrivalLocal: LocalDateTime;
  durationMinutes: number;
  price: number;
  currency: "NZD";
  seatsBooked: number;
  seatsAvailable: number;
  bookings: BookingDocument[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicSchedule {
  id: string;
  flightKey: string;
  flightNumber: string;
  routeId: string;
  serviceName: string;
  aircraftCode: string;
  aircraftName: string;
  capacity: number;
  origin: Airport;
  destination: Airport;
  departureUtc: string;
  arrivalUtc: string;
  departureLocal: LocalDateTime;
  arrivalLocal: LocalDateTime;
  durationMinutes: number;
  price: number;
  currency: "NZD";
  seatsBooked: number;
  seatsAvailable: number;
}

export interface PublicBooking {
  reference: string;
  passenger: Passenger;
  seats: number;
  status: "confirmed";
  createdAt: string;
  totalPrice: number;
}

export interface BookingWithSchedule {
  booking: PublicBooking;
  schedule: PublicSchedule;
}

export interface CreateBookingInput {
  scheduleId: string;
  title: string;
  firstName: string;
  lastName: string;
  gender?: string;
  email: string;
  seats: number;
}
