"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { formatDuration, formatLocalDateTime, formatMoney } from "@/lib/dateTime";
import type { BookingWithSchedule } from "@/lib/types";

export default function PassengerLookup() {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<BookingWithSchedule[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setSearched(true);
    setError("");

    try {
      const response = await fetch(`/api/bookings/by-passenger?email=${encodeURIComponent(email.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Lookup failed.");
      setBookings(data.bookings || []);
    } catch (lookupError) {
      setBookings([]);
      setError(lookupError instanceof Error ? lookupError.message : "Lookup failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="booking-shell passenger-page-grid">
      <div>
        <form className="search-panel" onSubmit={submit}>
          <p className="eyebrow">Passenger trips</p>
          <h1>Find bookings by email</h1>
          <p className="muted form-intro">
            Enter the same email address used during booking. The system searches active embedded booking records inside each scheduled flight.
          </p>
          {error && <p className="alert error">{error}</p>}
          <label>
            Passenger email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ella.lee@blobmail.com" required />
          </label>
          <button className="primary-action" type="submit" disabled={loading}>
            {loading ? "Searching..." : "Find bookings"}
          </button>
        </form>

        <article className="side-note-panel">
          <p className="eyebrow">Lookup tip</p>
          <p>Passenger lookup is useful for testing the assignment requirement to fetch and display all scheduled flights booked by a given passenger or customer.</p>
        </article>
      </div>

      <div className="results-panel">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Matched flights</p>
            <h2>{bookings.length ? `${bookings.length} active booking${bookings.length === 1 ? "" : "s"}` : "Passenger itinerary"}</h2>
          </div>
          <Link className="secondary-action" href="/search">Add another flight</Link>
        </div>

        {!loading && searched && bookings.length === 0 && !error && (
          <div className="empty-state">
            <h3>No bookings found</h3>
            <p>Bookings are matched by the passenger email address used on the invoice.</p>
          </div>
        )}

        <div className="flight-list">
          {bookings.map(({ booking, schedule }) => (
            <article className="flight-card rich-flight-card" key={booking.reference}>
              <div className="flight-main">
                <p className="flight-number">{booking.reference}</p>
                <h3>
                  {schedule.origin.city} to {schedule.destination.city}
                </h3>
                <p className="muted">{booking.passenger.title} {booking.passenger.firstName} {booking.passenger.lastName}</p>
                <div className="code-row">
                  <span>{schedule.origin.code}</span>
                  <span>→</span>
                  <span>{schedule.destination.code}</span>
                </div>
              </div>
              <div className="flight-times">
                <div>
                  <span>Depart</span>
                  <strong>{formatLocalDateTime(schedule.departureLocal)}</strong>
                  <small>{schedule.origin.zoneLabel}</small>
                </div>
                <div>
                  <span>Arrive</span>
                  <strong>{formatLocalDateTime(schedule.arrivalLocal)}</strong>
                  <small>{schedule.destination.zoneLabel}</small>
                </div>
              </div>
              <div className="flight-meta enhanced-meta">
                <span>{schedule.flightNumber}</span>
                <span>{booking.seats} seat{booking.seats === 1 ? "" : "s"}</span>
                <span>{formatDuration(schedule.durationMinutes)}</span>
                <strong>{formatMoney(booking.totalPrice)}</strong>
              </div>
              <Link className="secondary-action" href={`/invoice/${booking.reference}`}>Open invoice</Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
