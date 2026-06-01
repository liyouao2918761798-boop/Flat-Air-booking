import type { Aircraft, Airport, AirportCode, RoutePattern } from "./types";

export const AIRPORTS: Record<AirportCode, Airport> = {
  NZNE: {
    code: "NZNE",
    name: "Dairy Flat Airport",
    city: "Dairy Flat",
    country: "New Zealand",
    offsetMinutes: 12 * 60,
    zoneLabel: "GMT+12"
  },
  YSSY: {
    code: "YSSY",
    name: "Sydney Kingsford Smith Airport",
    city: "Sydney",
    country: "Australia",
    offsetMinutes: 10 * 60,
    zoneLabel: "GMT+10"
  },
  NZRO: {
    code: "NZRO",
    name: "Rotorua Airport",
    city: "Rotorua",
    country: "New Zealand",
    offsetMinutes: 12 * 60,
    zoneLabel: "GMT+12"
  },
  NZGB: {
    code: "NZGB",
    name: "Claris Airport",
    city: "Great Barrier Island",
    country: "New Zealand",
    offsetMinutes: 12 * 60,
    zoneLabel: "GMT+12"
  },
  NZCI: {
    code: "NZCI",
    name: "Tuuta Airport",
    city: "Chatham Islands",
    country: "New Zealand",
    offsetMinutes: 12 * 60 + 45,
    zoneLabel: "GMT+12:45"
  },
  NZTL: {
    code: "NZTL",
    name: "Lake Tekapo Airport",
    city: "Lake Tekapo",
    country: "New Zealand",
    offsetMinutes: 12 * 60,
    zoneLabel: "GMT+12"
  }
};

export const AIRCRAFT: Record<string, Aircraft> = {
  SJ30I: {
    code: "SJ30I",
    name: "SyberJet SJ30i",
    capacity: 6
  },
  CIRRUS_ONE: {
    code: "CIRRUS_ONE",
    name: "Cirrus Vision SF50",
    capacity: 4
  },
  CIRRUS_TWO: {
    code: "CIRRUS_TWO",
    name: "Cirrus Vision SF50",
    capacity: 4
  },
  HONDA_ONE: {
    code: "HONDA_ONE",
    name: "HondaJet Elite",
    capacity: 5
  },
  HONDA_TWO: {
    code: "HONDA_TWO",
    name: "HondaJet Elite",
    capacity: 5
  }
};

// JavaScript getUTCDay numbering: Sunday 0, Monday 1, ..., Saturday 6.
export const ROUTE_PATTERNS: RoutePattern[] = [
  {
    id: "prestige-sydney-out",
    flightNumber: "DFA101",
    origin: "NZNE",
    destination: "YSSY",
    aircraftCode: "SJ30I",
    daysOfWeek: [5],
    departureTime: "10:30",
    durationMinutes: 225,
    price: 690,
    serviceName: "Sydney prestige outbound"
  },
  {
    id: "prestige-sydney-return",
    flightNumber: "DFA102",
    origin: "YSSY",
    destination: "NZNE",
    aircraftCode: "SJ30I",
    daysOfWeek: [0],
    departureTime: "15:00",
    durationMinutes: 200,
    price: 690,
    serviceName: "Sydney prestige return"
  },
  {
    id: "rotorua-morning-out",
    flightNumber: "DFA201",
    origin: "NZNE",
    destination: "NZRO",
    aircraftCode: "CIRRUS_ONE",
    daysOfWeek: [1, 2, 3, 4, 5],
    departureTime: "07:20",
    durationMinutes: 40,
    price: 149,
    serviceName: "Rotorua morning shuttle"
  },
  {
    id: "rotorua-morning-return",
    flightNumber: "DFA202",
    origin: "NZRO",
    destination: "NZNE",
    aircraftCode: "CIRRUS_ONE",
    daysOfWeek: [1, 2, 3, 4, 5],
    departureTime: "08:45",
    durationMinutes: 40,
    price: 149,
    serviceName: "Rotorua morning return"
  },
  {
    id: "rotorua-evening-out",
    flightNumber: "DFA203",
    origin: "NZNE",
    destination: "NZRO",
    aircraftCode: "CIRRUS_ONE",
    daysOfWeek: [1, 2, 3, 4, 5],
    departureTime: "16:35",
    durationMinutes: 40,
    price: 169,
    serviceName: "Rotorua evening shuttle"
  },
  {
    id: "rotorua-evening-return",
    flightNumber: "DFA204",
    origin: "NZRO",
    destination: "NZNE",
    aircraftCode: "CIRRUS_ONE",
    daysOfWeek: [1, 2, 3, 4, 5],
    departureTime: "18:00",
    durationMinutes: 40,
    price: 169,
    serviceName: "Rotorua evening return"
  },
  {
    id: "great-barrier-out",
    flightNumber: "DFA301",
    origin: "NZNE",
    destination: "NZGB",
    aircraftCode: "CIRRUS_TWO",
    daysOfWeek: [1, 3, 5],
    departureTime: "09:30",
    durationMinutes: 35,
    price: 129,
    serviceName: "Great Barrier outbound"
  },
  {
    id: "great-barrier-return",
    flightNumber: "DFA302",
    origin: "NZGB",
    destination: "NZNE",
    aircraftCode: "CIRRUS_TWO",
    daysOfWeek: [2, 4, 6],
    departureTime: "10:30",
    durationMinutes: 35,
    price: 129,
    serviceName: "Great Barrier return"
  },
  {
    id: "chatham-out",
    flightNumber: "DFA401",
    origin: "NZNE",
    destination: "NZCI",
    aircraftCode: "HONDA_ONE",
    daysOfWeek: [2, 5],
    departureTime: "08:15",
    durationMinutes: 130,
    price: 349,
    serviceName: "Chatham Islands outbound"
  },
  {
    id: "chatham-return",
    flightNumber: "DFA402",
    origin: "NZCI",
    destination: "NZNE",
    aircraftCode: "HONDA_ONE",
    daysOfWeek: [3, 6],
    departureTime: "13:00",
    durationMinutes: 150,
    price: 349,
    serviceName: "Chatham Islands return"
  },
  {
    id: "tekapo-out",
    flightNumber: "DFA501",
    origin: "NZNE",
    destination: "NZTL",
    aircraftCode: "HONDA_TWO",
    daysOfWeek: [1],
    departureTime: "11:00",
    durationMinutes: 95,
    price: 229,
    serviceName: "Lake Tekapo outbound"
  },
  {
    id: "tekapo-return",
    flightNumber: "DFA502",
    origin: "NZTL",
    destination: "NZNE",
    aircraftCode: "HONDA_TWO",
    daysOfWeek: [2],
    departureTime: "13:15",
    durationMinutes: 95,
    price: 229,
    serviceName: "Lake Tekapo return"
  }
];

export const ROUTE_SHORTCUTS = [
  { label: "Sydney", origin: "NZNE", destination: "YSSY" },
  { label: "Rotorua", origin: "NZNE", destination: "NZRO" },
  { label: "Great Barrier", origin: "NZNE", destination: "NZGB" },
  { label: "Chatham Islands", origin: "NZNE", destination: "NZCI" },
  { label: "Lake Tekapo", origin: "NZNE", destination: "NZTL" }
] as const;

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const AIRCRAFT_PROFILES = [
  {
    code: "SJ30I",
    name: "SyberJet SJ30i",
    capacity: 6,
    role: "Prestige international service",
    cabin: "Luxury light jet cabin for the Sydney weekend route.",
    highlights: ["Highest capacity in the fleet", "Used on the Sydney service", "Ideal for premium weekend travel"]
  },
  {
    code: "CIRRUS_ONE",
    name: "Cirrus Vision SF50",
    capacity: 4,
    role: "Rotorua weekday shuttle",
    cabin: "Compact personal jet configured for high-frequency regional legs.",
    highlights: ["Morning and evening rotations", "Four passenger seats", "Fast short-hop turnaround"]
  },
  {
    code: "CIRRUS_TWO",
    name: "Cirrus Vision SF50",
    capacity: 4,
    role: "Great Barrier Island service",
    cabin: "Small jet service suited to low-volume island routes.",
    highlights: ["Three outbound services weekly", "Return services on alternate days", "Clear low-capacity booking logic"]
  },
  {
    code: "HONDA_ONE",
    name: "HondaJet Elite",
    capacity: 5,
    role: "Chatham Islands service",
    cabin: "Five-seat jet used for the longer eastbound and westbound Chatham sectors.",
    highlights: ["Handles GMT+12:45 timezone", "Twice weekly route", "Longer westbound return"]
  },
  {
    code: "HONDA_TWO",
    name: "HondaJet Elite",
    capacity: 5,
    role: "Lake Tekapo service",
    cabin: "Five-seat aircraft assigned to the South Island scenic route.",
    highlights: ["Weekly outbound flight", "Tuesday return", "Premium regional connection"]
  }
];

export const ROUTE_GUIDES = [
  {
    id: "sydney",
    title: "Sydney Prestige Weekend",
    origin: "NZNE" as AirportCode,
    destination: "YSSY" as AirportCode,
    tagline: "A premium Friday-to-Sunday international weekend service.",
    imageLabel: "Prestige",
    bestFor: "Business weekends, premium city breaks, special events",
    outbound: "Friday mid-morning from Dairy Flat",
    inbound: "Sunday mid-afternoon from Sydney",
    timezoneNote: "Sydney is shown in GMT+10 while Dairy Flat uses GMT+12 in this assignment model.",
    searchTip: "Search a 3-5 week date range because the route only has one outbound flight per week."
  },
  {
    id: "rotorua",
    title: "Rotorua Weekday Shuttle",
    origin: "NZNE" as AirportCode,
    destination: "NZRO" as AirportCode,
    tagline: "Twice-daily weekday services for frequent short regional travel.",
    imageLabel: "Shuttle",
    bestFor: "Day trips, meetings, tourism connections",
    outbound: "Monday-Friday early morning and late afternoon from Dairy Flat",
    inbound: "Monday-Friday soon after morning arrival and again in the evening",
    timezoneNote: "Both airports use the same assignment timezone, GMT+12.",
    searchTip: "Search any weekday and you should usually see morning and evening options."
  },
  {
    id: "great-barrier",
    title: "Great Barrier Island",
    origin: "NZNE" as AirportCode,
    destination: "NZGB" as AirportCode,
    tagline: "Low-capacity island service between Dairy Flat and Claris Airport.",
    imageLabel: "Island",
    bestFor: "Island visits, weekend stays, small group travel",
    outbound: "Monday, Wednesday, and Friday mornings from Dairy Flat",
    inbound: "Tuesday, Thursday, and Saturday mornings from Claris",
    timezoneNote: "Both airports use GMT+12 in the assignment.",
    searchTip: "Use a broad range because outbound and return days are different."
  },
  {
    id: "chatham",
    title: "Chatham Islands",
    origin: "NZNE" as AirportCode,
    destination: "NZCI" as AirportCode,
    tagline: "A longer regional sector with a visible 45-minute timezone difference.",
    imageLabel: "Remote",
    bestFor: "Remote island travel, longer regional sectors, timetable demonstration",
    outbound: "Tuesday and Friday from Dairy Flat",
    inbound: "Wednesday and Saturday from Tuuta Airport",
    timezoneNote: "Tuuta Airport is shown as GMT+12:45, so local arrival times differ from mainland New Zealand.",
    searchTip: "Search Tuesday-Friday windows to see both outbound and return possibilities."
  },
  {
    id: "tekapo",
    title: "Lake Tekapo Scenic Link",
    origin: "NZNE" as AirportCode,
    destination: "NZTL" as AirportCode,
    tagline: "A weekly South Island connection with a Tuesday return.",
    imageLabel: "Scenic",
    bestFor: "Short scenic trips, regional access, low-frequency route search testing",
    outbound: "Monday from Dairy Flat",
    inbound: "Tuesday from Lake Tekapo",
    timezoneNote: "Both airports use GMT+12 in the assignment.",
    searchTip: "Search at least two weeks to make the low-frequency pattern easy to find."
  }
];

export const BOOKING_STEPS = [
  {
    title: "Search real dates",
    text: "Select an origin, destination, and date range. The API creates schedule records for calendar dates, not only weekday names."
  },
  {
    title: "Choose a flight",
    text: "Each card shows aircraft, local departure and arrival times, capacity, and current seats available."
  },
  {
    title: "Enter passenger details",
    text: "The booking form checks the selected flight and prevents more seats being booked than are available."
  },
  {
    title: "Save the reference",
    text: "The invoice page gives a unique booking reference that can be used to view or cancel the booking."
  }
];
