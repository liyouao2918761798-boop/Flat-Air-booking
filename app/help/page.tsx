import Link from "next/link";

const faqs = [
  {
    question: "How do I find low-frequency routes?",
    answer: "Use a wide date range. Sydney, Lake Tekapo, Great Barrier Island, and the Chatham Islands do not operate every day, so a one-day search may return no flights."
  },
  {
    question: "Where is my booking reference?",
    answer: "After booking, the invoice page displays a reference such as DFA-260531-ABC123. Use this reference to open or cancel the booking."
  },
  {
    question: "How are passenger trips found?",
    answer: "The passenger trips page searches active embedded bookings by the passenger email address used in the booking form."
  },
  {
    question: "Why do times show timezone labels?",
    answer: "The assignment includes mainland New Zealand, Sydney, and Chatham Islands time differences. The UI therefore displays local time plus each airport timezone label."
  },
  {
    question: "What should I do after pushing to GitHub?",
    answer: "Check Vercel deployment logs, confirm the MongoDB environment variables are set, redeploy, then run the seed endpoint once so Atlas contains scheduled flights."
  }
];

export default function HelpPage() {
  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">Help and submission notes</p>
        <h1>Using the Dairy Flat Air booking prototype</h1>
        <p className="page-lead">
          This page gives clear user guidance and also helps markers understand how the main features are intended to be tested.
        </p>
      </section>

      <section className="help-grid">
        <article className="feature-panel">
          <p className="eyebrow">Quick test flow</p>
          <h2>Recommended marking path</h2>
          <ol className="number-list">
            <li>Open Search and choose Dairy Flat to Rotorua for a weekday range.</li>
            <li>Book one or more seats using a passenger email address.</li>
            <li>Save the generated invoice reference.</li>
            <li>Use Passenger trips to find the booking by email.</li>
            <li>Use Cancel to remove the booking and restore the seat count.</li>
          </ol>
        </article>

        <article className="feature-panel accent-panel">
          <p className="eyebrow">Deployment checklist</p>
          <h2>Vercel and MongoDB checks</h2>
          <ul className="check-list">
            <li>MONGODB_URI is configured in Vercel Environment Variables</li>
            <li>MONGODB_DB is configured, for example dairy_flat_air</li>
            <li>MongoDB Atlas Network Access allows the Vercel deployment</li>
            <li>SEED_SECRET is set before running /api/seed</li>
            <li>The latest GitHub commit has been redeployed on Vercel</li>
          </ul>
        </article>
      </section>

      <section className="faq-list">
        {faqs.map((faq) => (
          <article className="faq-card" key={faq.question}>
            <h2>{faq.question}</h2>
            <p>{faq.answer}</p>
          </article>
        ))}
      </section>

      <section className="content-section centered-cta">
        <h2>Ready to test the main flow?</h2>
        <div className="hero-actions center-actions">
          <Link className="primary-action" href="/search">Search flights</Link>
          <Link className="secondary-action" href="/routes">Read route guide</Link>
        </div>
      </section>
    </>
  );
}
