import Link from 'next/link';
import { requireCustomer } from '@/lib/customers';
import { listOrders, orderDate } from '@/lib/orders';
import { formatPrice, imageUrl, waLink } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My Orders', robots: { index: false } };

export default async function MyOrdersPage({ searchParams }) {
  const customer = await requireCustomer('/orders');
  const { placed } = await searchParams;
  const orders = await listOrders({ customerId: customer.id });
  const justPlaced = orders.some((o) => String(o.id) === placed);

  return (
    <section className="section section-tight">
      <div className="container orders">
        <div className="orders-head">
          <div>
            <h1>My Orders</h1>
            <p className="muted">Hello, {customer.name}</p>
          </div>
          <form method="post" action="/api/customer/logout">
            <button className="btn btn-outline btn-sm">Logout</button>
          </form>
        </div>
        {justPlaced && <div className="alert alert-success" role="status">Payment confirmed. Your order #{placed} is placed successfully! We will contact you soon.</div>}
        {!orders.length && (
          <div className="empty">
            <h3>No orders yet</h3>
            <p>Your orders will be shown here after payment.</p>
            <Link href="/products" className="btn btn-primary">View Products</Link>
          </div>
        )}
        {orders.map((o) => (
          <article className="order-card" key={o.id}>
            {o.product?.main_image && <img src={imageUrl(o.product.main_image)} alt="" />}
            <div className="order-info">
              <div className="order-top">
                <b>{o.product_name}</b>
                <span className={`badge ${o.status === 'completed' ? 'badge-green' : ''}`}>{o.status === 'completed' ? '✓ Completed' : 'Order Placed'}</span>
              </div>
              <strong className="order-price">{formatPrice(o.amount / 100)} <small>Paid</small></strong>
              <p>Order #{o.id} · {orderDate(o.paid_at)}</p>
              {o.completed_at && <p>Completed on {orderDate(o.completed_at)}</p>}
              <p>{o.name}, {o.phone}<br />{o.address}, {o.city} – {o.pincode}</p>
              <p>Payment ID: {o.payment_id}</p>
              <a href={waLink(`Hi Smart Computer, I have a question about my order #${o.id}: ${o.product_name}`)} target="_blank" rel="noreferrer">Need help? WhatsApp us</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
