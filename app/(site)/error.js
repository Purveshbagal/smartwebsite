'use client';

export default function Error({ reset }) {
  return (
    <section className="section">
      <div className="container empty">
        <h3>Something went wrong</h3>
        <p>We could not load this page right now. Please try again in a moment.</p>
        <button className="btn btn-primary" onClick={() => reset()}>Try Again</button>
      </div>
    </section>
  );
}
