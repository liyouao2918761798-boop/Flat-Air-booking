import PassengerLookup from "@/components/PassengerLookup";

export default function TripsPage() {
  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">Passenger itinerary</p>
        <h1>Find active bookings</h1>
        <p className="page-lead">
          Use a passenger email address to display all active scheduled flights connected to that customer.
        </p>
      </section>
      <PassengerLookup />
    </>
  );
}
