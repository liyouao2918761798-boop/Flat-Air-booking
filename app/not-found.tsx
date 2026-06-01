import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-heading">
      <p className="eyebrow">Not found</p>
      <h1>This page or booking could not be found.</h1>
      <Link className="primary-action" href="/search">Search flights</Link>
    </section>
  );
}
