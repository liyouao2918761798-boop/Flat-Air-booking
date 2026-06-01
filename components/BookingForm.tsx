"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { formatDuration, formatLocalDateTime, formatMoney } from "@/lib/dateTime";
import type { PublicSchedule } from "@/lib/types";

const samplePassengers = [
  { title: "Mr", firstName: "Ojas", lastName: "Naik", gender: "m", email: "ojas.naik@proton.com" },
  { title: "Miss", firstName: "Ella", lastName: "Lee", gender: "f", email: "ella.lee@blobmail.com" },
  { title: "Ms", firstName: "Anika", lastName: "Patel", gender: "f", email: "anika.patel@blobmail.com" }
];

interface BookingFormProps {
  schedule: PublicSchedule;
}

export default function BookingForm({ schedule }: BookingFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "Mr",
    firstName: "",
    lastName: "",
    gender: "",
    email: "",
    seats: "1"
  });
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const seats = Math.max(1, Number(form.seats) || 1);
  const totalPrice = useMemo(() => schedule.price * seats, [schedule.price, seats]);
  const seatOptions = Array.from({ length: Math.max(1, schedule.seatsAvailable) }, (_, index) => index + 1).slice(0, 6);

  function update(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function fillSample(index: number) {
    const passenger = samplePassengers[index % samplePassengers.length];
    setForm((current) => ({ ...current, ...passenger, seats: "1" }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    if (!termsAccepted) {
      setLoading(false);
      setError("Please confirm the booking summary before creating the booking.");
      return;
    }

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduleId: schedule.id,
          ...form,
          seats: Number(form.seats)
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Booking failed.");
      router.push(data.invoiceUrl);
    } catch (bookingError) {
      setError(bookingError instanceof Error ? bookingError.message : "Booking failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="booking-shell two-column booking-page-grid">
      <article className="detail-panel itinerary-panel">
        <p className="eyebrow">Selected flight</p>
        <h1>
          {schedule.origin.city} to {schedule.destination.city}
        </h1>
        <p className="muted detail-intro">
          Review the local departure and arrival times carefully. The invoice will use the same passenger email to support later trip lookup and cancellation.
        </p>

        <div className="route-timeline">
          <div>
            <span>{schedule.origin.code}</span>
            <strong>{schedule.departureLocal.time}</strong>
            <small>{schedule.departureLocal.date} · {schedule.origin.zoneLabel}</small>
          </div>
          <div className="timeline-line">{formatDuration(schedule.durationMinutes)}</div>
          <div>
            <span>{schedule.destination.code}</span>
            <strong>{schedule.arrivalLocal.time}</strong>
            <small>{schedule.arrivalLocal.date} · {schedule.destination.zoneLabel}</small>
          </div>
        </div>

        <dl className="detail-list">
          <div>
            <dt>Flight</dt>
            <dd>{schedule.flightNumber}</dd>
          </div>
          <div>
            <dt>Service</dt>
            <dd>{schedule.serviceName}</dd>
          </div>
          <div>
            <dt>Aircraft</dt>
            <dd>{schedule.aircraftName}</dd>
          </div>
          <div>
            <dt>Departure</dt>
            <dd>{formatLocalDateTime(schedule.departureLocal)}</dd>
          </div>
          <div>
            <dt>Arrival</dt>
            <dd>{formatLocalDateTime(schedule.arrivalLocal)}</dd>
          </div>
          <div>
            <dt>Seat availability</dt>
            <dd>{schedule.seatsAvailable} of {schedule.capacity}</dd>
          </div>
          <div>
            <dt>Price per seat</dt>
            <dd>{formatMoney(schedule.price)}</dd>
          </div>
        </dl>

        <div className="info-callout">
          <strong>Before you continue</strong>
          <p>This assignment prototype stores bookings inside the selected schedule document and updates the remaining seat count after confirmation.</p>
        </div>
      </article>

      <form className="form-panel enriched-form" onSubmit={submit}>
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Passenger details</p>
            <h2>Confirm booking</h2>
          </div>
          <button className="ghost-action" type="button" onClick={() => fillSample(Date.now())}>
            Sample passenger
          </button>
        </div>

        {error && <p className="alert error">{error}</p>}

        <div className="compact-grid">
          <label>
            Title
            <select value={form.title} onChange={(event) => update("title", event.target.value)}>
              <option>Mr</option>
              <option>Mrs</option>
              <option>Miss</option>
              <option>Ms</option>
              <option>Dr</option>
            </select>
          </label>
          <label>
            Seats
            <select value={form.seats} onChange={(event) => update("seats", event.target.value)}>
              {seatOptions.map((seatCount) => (
                <option key={seatCount} value={seatCount}>{seatCount}</option>
              ))}
            </select>
          </label>
        </div>

        <label>
          First name
          <input value={form.firstName} onChange={(event) => update("firstName", event.target.value)} required />
        </label>

        <label>
          Last name
          <input value={form.lastName} onChange={(event) => update("lastName", event.target.value)} required />
        </label>

        <label>
          Email
          <input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} required />
        </label>

        <label>
          Gender
          <select value={form.gender} onChange={(event) => update("gender", event.target.value)}>
            <option value="">Not specified</option>
            <option value="f">Female</option>
            <option value="m">Male</option>
          </select>
        </label>

        <div className="fare-breakdown">
          <div>
            <span>{seats} × fare</span>
            <strong>{formatMoney(schedule.price * seats)}</strong>
          </div>
          <div>
            <span>Taxes and fees</span>
            <strong>Included</strong>
          </div>
          <div className="fare-total">
            <span>Total due</span>
            <strong>{formatMoney(totalPrice)}</strong>
          </div>
        </div>

        <label className="checkbox-line">
          <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} />
          <span>I have checked the passenger name, email address, route, date, and number of seats.</span>
        </label>

        <button className="primary-action" type="submit" disabled={loading || schedule.seatsAvailable < 1}>
          {loading ? "Creating booking..." : "Create booking and invoice"}
        </button>

        <Link className="secondary-action" href="/search">Back to flight search</Link>
      </form>
    </section>
  );
}
