import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container empty">
        <h1 className="nf-code">404</h1>
        <h3>Page not found</h3>
        <p>The page or product you are looking for does not exist or was removed.</p>
        <Link href="/products" className="btn btn-primary">Browse Products</Link>
      </div>
    </section>
  );
}
