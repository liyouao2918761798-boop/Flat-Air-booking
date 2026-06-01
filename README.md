# Dairy Flat Air Booking System

Student: Li Youao  
Student ID: 24025209  
Course: 159.352 Assignment 2

This is a Next.js and MongoDB Atlas web application for the fictitious Dairy Flat airline booking system. It implements a rolling weekly timetable, flight search, booking, cancellation, passenger trip lookup, booking references, invoice pages, and capacity checks.

## Implemented Requirements

- Landing page as the application entry point.
- Search scheduled flights by origin, destination, and real calendar dates.
- Create bookings for selected scheduled flights.
- Reject bookings when a flight does not have enough remaining seats.
- Generate unique booking references.
- Cancel bookings and return seats to the flight.
- Search all flights booked by a passenger email address.
- Display invoice pages with passenger, price, departure, arrival, aircraft, and route details.
- Uses MongoDB Atlas collections for schedules and passengers, with bookings embedded in schedule documents.
- Generates more than one week of scheduled flights from the rolling timetable.
- Includes fixed timezone offsets required by the brief: mainland New Zealand GMT+12, Chatham Islands GMT+12:45, and Sydney GMT+10.

## UI Improvements Added

This version includes a richer front end for clearer marking and better user experience:

- New route guide page with weekly timetable, route descriptions, search tips, and timezone notes.
- New fleet page showing aircraft capacity and route allocation.
- New help page with a recommended test flow and Vercel/MongoDB checklist.
- Improved homepage with route cards, workflow explanation, and assessment coverage summary.
- Improved search results with sorting, route tips, availability badges, seat meter, local airport timezones, and result statistics.
- Improved booking form with route timeline, fare breakdown, confirmation checkbox, and clearer capacity information.
- Improved passenger lookup, cancellation page, and invoice page with richer details and guidance.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example` and set `MONGODB_URI` to your MongoDB Atlas connection string.

3. Seed the database:

```bash
npm run seed
```

4. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Vercel Deployment

1. Push this project to a GitHub repository.
2. Import the repository in Vercel.
3. Add the environment variables from `.env.example` in the Vercel project settings.
4. Deploy.
5. After deployment, run the seed script locally against the same Atlas database, or send a POST request to `/api/seed` with the `x-seed-secret` header set to `SEED_SECRET`.

The search API also creates missing timetable schedules for the requested real date range, so the deployed app remains usable even if the marker searches dates outside the initial seed window.

## Useful API Routes

- `GET /api/airports`
- `GET /api/schedules?date1=2026-06-10&date2=2026-06-30&orig=NZNE&dest=YSSY`
- `POST /api/bookings`
- `GET /api/bookings/{reference}`
- `DELETE /api/bookings/{reference}`
- `GET /api/bookings/by-passenger?email=example@example.com`
- `POST /api/seed`

## Submission

Submit:

- The deployed Vercel URL.
- The source code repository or this project folder.

If a submission text box is required, use:

```text
Name: Li Youao
Student ID: 24025209
Project: Dairy Flat Air Booking System
Vercel URL: <paste deployed Vercel URL here>
Repository/source: <paste repository URL or upload source package>
```
