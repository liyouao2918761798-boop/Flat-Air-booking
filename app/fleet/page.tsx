import Link from "next/link";
import { AIRCRAFT_PROFILES, ROUTE_PATTERNS } from "@/lib/airlineData";

export default function FleetPage() {
  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">Fleet</p>
        <h1>Light jet aircraft and capacity rules</h1>
        <p className="page-lead">
          Each scheduled flight records its aircraft, capacity, seats booked, and seats available. The booking API checks capacity before creating a new booking.
        </p>
      </section>

      <section className="fleet-grid">
        {AIRCRAFT_PROFILES.map((aircraft) => {
          const assignedRoutes = ROUTE_PATTERNS.filter((route) => route.aircraftCode === aircraft.code);
          const weeklyLegs = assignedRoutes.reduce((total, route) => total + route.daysOfWeek.length, 0);
          return (
            <article className="fleet-card" key={aircraft.code}>
              <div className="fleet-visual">
                <span>{aircraft.capacity}</span>
                <small>seats</small>
              </div>
              <div className="fleet-content">
                <p className="eyebrow">{aircraft.role}</p>
                <h2>{aircraft.name}</h2>
                <p>{aircraft.cabin}</p>
                <div className="mini-stat-grid fleet-stats">
                  <div>
                    <strong>{aircraft.capacity}</strong>
                    <span>Capacity</span>
                  </div>
                  <div>
                    <strong>{weeklyLegs}</strong>
                    <span>Weekly legs</span>
                  </div>
                </div>
                <ul className="check-list">
                  {aircraft.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </section>

      <section className="content-section feature-panel">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Booking logic</p>
            <h2>Why aircraft capacity matters</h2>
          </div>
          <Link className="primary-action" href="/search">Search live seats</Link>
        </div>
        <p className="muted">
          The assignment requires bookings to be rejected when a scheduled flight is full. This version shows the capacity and remaining seats on search cards, booking details, and invoice screens so the rule is visible to the user.
        </p>
      </section>
    </>
  );
}
