import FlightSearch from "@/components/FlightSearch";

export default function SearchPage() {
  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">Search</p>
        <h1>Find scheduled flights</h1>
        <p className="page-lead">
          Search by real calendar dates, origin, and destination. The results include aircraft, local timezone labels, seat availability, and live booking links.
        </p>
      </section>
      <FlightSearch />
    </>
  );
}
