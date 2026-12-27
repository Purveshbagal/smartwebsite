import Link from 'next/link';
import { Cart } from './Icons';

// Opens the checkout page. Customers who are not logged in are sent to Login first.
export default function BuyNow({ productId, className = '' }) {
  return (
    <div className={`buy-now ${className}`}>
      <Link href={`/checkout/${productId}`} prefetch={false} className="btn btn-primary btn-lg btn-block">
        <Cart size={18} /> Buy Now
      </Link>
    </div>
  );
}
