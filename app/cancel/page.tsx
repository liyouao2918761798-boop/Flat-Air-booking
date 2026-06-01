import CancelBooking from "@/components/CancelBooking";

export default function CancelPage() {
  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">Manage booking</p>
        <h1>Cancel a confirmed booking</h1>
        <p className="page-lead">
          Cancelling a booking removes it from the active schedule and restores the seats to the flight.
        </p>
      </section>
      <CancelBooking />
    </>
  );
}
