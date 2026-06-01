import Link from "next/link";
import FlightSearch from "@/components/FlightSearch";
import { AIRCRAFT, AIRPORTS, BOOKING_STEPS, ROUTE_GUIDES, ROUTE_PATTERNS } from "@/lib/airlineData";
import { formatDuration, formatMoney } from "@/lib/dateTime";

export default function HomePage() {
  const airportCount = Object.keys(AIRPORTS).length;
  const weeklyLegs = ROUTE_PATTERNS.reduce((total, route) => total + route.daysOfWeek.length, 0);
  const totalSeats = ROUTE_PATTERNS.reduce((total, route) => total + AIRCRAFT[route.aircraftCode].capacity * route.daysOfWeek.length, 0);
  const lowestFare = Math.min(...ROUTE_PATTERNS.map((route) => route.price));
  const longestFlight = ROUTE_PATTERNS.reduce((current, route) => (route.durationMinutes > current.durationMinutes ? route : current), ROUTE_PATTERNS[0]);

  return (
    <>
      <section className="hero-section enhanced-hero">
        <div className="hero-copy">
          <p className="eyebrow">Online booking system</p>
          <h1>Dairy Flat Air</h1>
          <p>
            A rich booking prototype for a fictional light-jet airline based at Dairy Flat Airport, with real calendar schedules, local airport times, aircraft capacity, invoice references, and cancellation support.
          </p>
          <div className="hero-actions">
            <Link className="primary-action" href="/search">Search flights</Link>
            <Link className="secondary-action" href="/routes">Explore routes</Link>
            <Link className="secondary-action" href="/trips">Find my bookings</Link>
          </div>
        </div>
        <div className="network-board rich-map" aria-label="Route network summary">
          <div className="map-ribbon">Dairy Flat hub network</div>
          <div className="hub-node">NZNE</div>
          <div className="route-node sydney">YSSY</div>
          <div className="route-node rotorua">NZRO</div>
          <div className="route-node barrier">NZGB</div>
          <div className="route-node chatham">NZCI</div>
          <div className="route-node tekapo">NZTL</div>
        </div>
      </section>

      <section className="metric-strip expanded-metrics" aria-label="Service summary">
        <div>
          <strong>{airportCount}</strong>
          <span>Airports served</span>
        </div>
        <div>
          <strong>{weeklyLegs}</strong>
          <span>Scheduled legs each week</span>
        </div>
        <div>
          <strong>{totalSeats}</strong>
          <span>Seats generated weekly</span>
        </div>
        <div>
          <strong>{formatMoney(lowestFare)}</strong>
          <span>Lowest one-way fare</span>
        </div>
        <div>
          <strong>{formatDuration(longestFlight.durationMinutes)}</strong>
          <span>Longest sector duration</span>
        </div>
      </section>

      <section className="content-section">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Route network</p>
            <h2>Designed around low-frequency regional services</h2>
          </div>
          <Link className="secondary-action" href="/routes">View full timetable guide</Link>
        </div>
        <div className="route-overview-grid">
          {ROUTE_GUIDES.map((route) => (
            <article className="route-overview-card" key={route.id}>
              <div className="route-badge">{route.imageLabel}</div>
              <h3>{route.title}</h3>
              <p>{route.tagline}</p>
              <dl>
                <div>
                  <dt>Outbound</dt>
                  <dd>{route.outbound}</dd>
                </div>
                <div>
                  <dt>Return</dt>
                  <dd>{route.inbound}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section split-feature">
        <article className="feature-panel">
          <p className="eyebrow">Booking workflow</p>
          <h2>Clear steps for searching, booking, checking, and cancelling</h2>
          <div className="step-list">
            {BOOKING_STEPS.map((step, index) => (
              <div className="step-item" key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
        <article className="feature-panel accent-panel">
          <p className="eyebrow">Assessment coverage</p>
          <h2>What this prototype demonstrates</h2>
          <ul className="check-list">
            <li>MongoDB Atlas schedule and embedded booking documents</li>
            <li>Search endpoint with origin, destination, and real date range</li>
            <li>Unique booking reference and invoice page</li>
            <li>Passenger trip lookup by email address</li>
            <li>Cancellation flow that restores seat availability</li>
            <li>Timezone labels for Sydney and the Chatham Islands</li>
          </ul>
        </article>
      </section>

      <FlightSearch />
    </>
  );
}
