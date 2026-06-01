import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookingByReference } from "@/lib/bookings";
import { formatDuration, formatLocalDateTime, formatMoney } from "@/lib/dateTime";

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const data = await getBookingByReference(reference);

  if (!data) notFound();

  const { booking, schedule } = data;

  return (
    <section className="invoice-page">
      <article className="invoice rich-invoice">
        <div className="invoice-header">
          <div>
            <p className="eyebrow">Booking invoice</p>
            <h1>{booking.reference}</h1>
            <p className="muted">Created {new Date(booking.createdAt).toLocaleString("en-NZ")}</p>
          </div>
          <div className="invoice-status">Confirmed</div>
        </div>

        <div className="invoice-route">
          <div>
            <span>{schedule.origin.code}</span>
            <strong>{schedule.origin.city}</strong>
            <small>{schedule.origin.name}</small>
          </div>
          <div className="route-line" aria-hidden="true" />
          <div>
            <span>{schedule.destination.code}</span>
            <strong>{schedule.destination.city}</strong>
            <small>{schedule.destination.name}</small>
          </div>
        </div>

        <div className="invoice-summary-strip">
          <div>
            <span>Passenger</span>
            <strong>{booking.passenger.firstName} {booking.passenger.lastName}</strong>
          </div>
          <div>
            <span>Seats</span>
            <strong>{booking.seats}</strong>
          </div>
          <div>
            <span>Total</span>
            <strong>{formatMoney(booking.totalPrice)}</strong>
          </div>
        </div>

        <dl className="detail-list invoice-grid">
          <div>
            <dt>Passenger</dt>
            <dd>{booking.passenger.title} {booking.passenger.firstName} {booking.passenger.lastName}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{booking.passenger.email}</dd>
          </div>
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
            <dt>Duration</dt>
            <dd>{formatDuration(schedule.durationMinutes)}</dd>
          </div>
          <div>
            <dt>Origin timezone</dt>
            <dd>{schedule.origin.zoneLabel}</dd>
          </div>
          <div>
            <dt>Destination timezone</dt>
            <dd>{schedule.destination.zoneLabel}</dd>
          </div>
          <div>
            <dt>Seats</dt>
            <dd>{booking.seats}</dd>
          </div>
          <div>
            <dt>Price per seat</dt>
            <dd>{formatMoney(schedule.price)}</dd>
          </div>
        </dl>

        <div className="fare-breakdown invoice-breakdown">
          <div>
            <span>{booking.seats} × passenger fare</span>
            <strong>{formatMoney(schedule.price * booking.seats)}</strong>
          </div>
          <div>
            <span>Taxes and fees</span>
            <strong>Included</strong>
          </div>
          <div className="fare-total">
            <span>Total</span>
            <strong>{formatMoney(booking.totalPrice)}</strong>
          </div>
        </div>

        <div className="invoice-note">
          <strong>Keep this reference safe</strong>
          <p>Use {booking.reference} to reopen this invoice or cancel the booking. Passenger lookup also works with {booking.passenger.email}.</p>
        </div>
      </article>

      <div className="invoice-actions">
        <Link className="secondary-action" href="/search">Search more flights</Link>
        <Link className="secondary-action" href="/trips">Find passenger trips</Link>
        <Link className="danger-link" href="/cancel">Cancel this booking</Link>
      </div>
    </section>
  );
}
