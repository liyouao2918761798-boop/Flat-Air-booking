"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { formatLocalDateTime, formatMoney } from "@/lib/dateTime";
import type { BookingWithSchedule } from "@/lib/types";

export default function CancelBooking() {
  const [reference, setReference] = useState("");
  const [result, setResult] = useState<BookingWithSchedule | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(reference.trim())}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Cancellation failed.");
      setResult({ booking: data.booking, schedule: data.schedule });
      setReference("");
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : "Cancellation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="booking-shell two-column cancel-page-grid">
      <div>
        <form className="form-panel" onSubmit={submit}>
          <p className="eyebrow">Cancel booking</p>
          <h1>Booking reference</h1>
          <p className="muted form-intro">
            Enter the booking reference shown on the invoice. Cancelling removes the embedded booking and adds the seats back to the selected scheduled flight.
          </p>
          {error && <p className="alert error">{error}</p>}
          <label>
            Reference
            <input
              value={reference}
              onChange={(event) => setReference(event.target.value.toUpperCase())}
              placeholder="DFA-260531-ABC123"
              required
            />
          </label>
          <button className="danger-action" type="submit" disabled={loading}>
            {loading ? "Cancelling..." : "Cancel booking"}
          </button>
        </form>

        <article className="side-note-panel danger-note">
          <p className="eyebrow">Important</p>
          <p>This prototype does not keep cancelled records as a separate audit collection. A cancelled booking is removed from the active flight schedule.</p>
        </article>
      </div>

      <article className="detail-panel">
        <p className="eyebrow">Status</p>
        {!result ? (
          <>
            <h2>Ready to cancel</h2>
            <p className="muted">The booking reference appears on the invoice page after a booking is created.</p>
            <div className="info-callout">
              <strong>Need to find your reference?</strong>
              <p>Use Passenger trips with the customer email address, open the invoice, then copy the booking reference from the top of the invoice.</p>
              <Link className="secondary-action" href="/trips">Find by passenger email</Link>
            </div>
          </>
        ) : (
          <>
            <div className="success-banner">
              <strong>Booking cancelled</strong>
              <span>{result.booking.reference}</span>
            </div>
            <dl className="detail-list">
              <div>
                <dt>Reference</dt>
                <dd>{result.booking.reference}</dd>
              </div>
              <div>
                <dt>Passenger</dt>
                <dd>{result.booking.passenger.firstName} {result.booking.passenger.lastName}</dd>
              </div>
              <div>
                <dt>Flight</dt>
                <dd>{result.schedule.flightNumber}</dd>
              </div>
              <div>
                <dt>Departure</dt>
                <dd>{formatLocalDateTime(result.schedule.departureLocal)}</dd>
              </div>
              <div>
                <dt>Seats restored</dt>
                <dd>{result.booking.seats}</dd>
              </div>
              <div>
                <dt>Refunded value</dt>
                <dd>{formatMoney(result.booking.totalPrice)}</dd>
              </div>
            </dl>
            <Link className="secondary-action" href="/search">Find another flight</Link>
          </>
        )}
      </article>
    </section>
  );
}
