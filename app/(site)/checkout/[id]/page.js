import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import CheckoutForm from '@/components/CheckoutForm';
import { requireCustomer } from '@/lib/customers';
import { lastAddress } from '@/lib/orders';
import { getProductById } from '@/lib/products';
import { canBuy } from '@/lib/razorpay';
import { formatPrice, imageUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Checkout', robots: { index: false } };

export default async function CheckoutPage({ params }) {
  const { id } = await params;
  const p = /^\d+$/.test(id) ? await getProductById(id) : null;
  if (!p) notFound();
  if (!canBuy(p)) redirect(`/products/${p.slug}`);
  const customer = await requireCustomer(`/checkout/${p.id}`);
  const details = (await lastAddress(customer.id)) || { name: customer.name, phone: customer.phone };

  return (
    <section className="section section-tight">
      <div className="container checkout">
        <div className="form-card">
          <h3>Your Details</h3>
          <p className="form-sub">Fill your details, then pay. Your order is placed only after the payment is confirmed.</p>
          <CheckoutForm productId={p.id} productName={p.name} price={formatPrice(p.price)} details={details} />
        </div>
        <aside className="form-card checkout-item">
          <h3>Order Summary</h3>
          {p.main_image && <img src={imageUrl(p.main_image)} alt={p.name} />}
          <b>{p.name}</b>
          <div className="checkout-total"><span>Total</span><strong>{formatPrice(p.price)}</strong></div>
          <Link href={`/products/${p.slug}`} className="link-arrow">Back to product</Link>
        </aside>
      </div>
    </section>
  );
}
