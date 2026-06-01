import Link from "next/link";
import { AIRPORTS, DAY_NAMES, ROUTE_GUIDES, ROUTE_PATTERNS } from "@/lib/airlineData";
import { formatDuration, formatMoney } from "@/lib/dateTime";

export default function RoutesPage() {
  return (
    <>
      <section className="page-heading route-heading">
        <p className="eyebrow">Route guide</p>
        <h1>Weekly timetable, search tips, and timezone notes</h1>
        <p className="page-lead">
          The timetable repeats week by week, but the application searches real calendar dates and stores generated schedule documents in MongoDB.
        </p>
      </section>

      <section className="route-detail-grid">
        {ROUTE_GUIDES.map((guide) => {
          const legs = ROUTE_PATTERNS.filter(
            (pattern) =>
              (pattern.origin === guide.origin && pattern.destination === guide.destination) ||
              (pattern.origin === guide.destination && pattern.destination === guide.origin)
          );

          return (
            <article className="route-detail-card" key={guide.id}>
              <div className="route-detail-header">
                <div>
                  <span className="route-badge">{guide.imageLabel}</span>
                  <h2>{guide.title}</h2>
                  <p>{guide.tagline}</p>
                </div>
                <Link className="secondary-action" href={`/search?route=${guide.id}`}>Search route</Link>
              </div>

              <div className="airport-pair">
                <div>
                  <strong>{AIRPORTS[guide.origin].code}</strong>
                  <span>{AIRPORTS[guide.origin].name}</span>
                </div>
                <div className="pair-line" aria-hidden="true" />
                <div>
                  <strong>{AIRPORTS[guide.destination].code}</strong>
                  <span>{AIRPORTS[guide.destination].name}</span>
                </div>
              </div>

              <dl className="detail-list compact-details">
                <div>
                  <dt>Best for</dt>
                  <dd>{guide.bestFor}</dd>
                </div>
                <div>
                  <dt>Outbound</dt>
                  <dd>{guide.outbound}</dd>
                </div>
                <div>
                  <dt>Return</dt>
                  <dd>{guide.inbound}</dd>
                </div>
                <div>
                  <dt>Timezone</dt>
                  <dd>{guide.timezoneNote}</dd>
                </div>
                <div>
                  <dt>Search tip</dt>
                  <dd>{guide.searchTip}</dd>
                </div>
              </dl>

              <div className="table-card">
                <h3>Scheduled legs</h3>
                <div className="responsive-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Flight</th>
                        <th>Route</th>
                        <th>Days</th>
                        <th>Departure</th>
                        <th>Duration</th>
                        <th>Fare</th>
                      </tr>
                    </thead>
                    <tbody>
                      {legs.map((leg) => (
                        <tr key={leg.id}>
                          <td>{leg.flightNumber}</td>
                          <td>{leg.origin} → {leg.destination}</td>
                          <td>{leg.daysOfWeek.map((day) => DAY_NAMES[day].slice(0, 3)).join(", ")}</td>
                          <td>{leg.departureTime}</td>
                          <td>{formatDuration(leg.durationMinutes)}</td>
                          <td>{formatMoney(leg.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
