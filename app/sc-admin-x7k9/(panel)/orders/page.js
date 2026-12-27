import Link from 'next/link';
import { listOrders, orderDate } from '@/lib/orders';
import { safe } from '@/lib/products';
import { ADMIN_PATH, formatPrice } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Orders' };

export default async function AdminOrdersPage({ searchParams }) {
  const status = (await searchParams).status === 'completed' ? 'completed' : 'new';
  const { data: all, error } = await safe(() => listOrders(), []);
  const orders = all.filter((o) => o.status === status);
  const count = (s) => all.filter((o) => o.status === s).length;

  return (
    <>
      <div className="admin-top">
        <div>
          <h1>Orders</h1>
          <p className="muted">Paid orders from the website. Click an order to see its details.</p>
        </div>
      </div>
      <div className="order-tabs">
        <Link href={`${ADMIN_PATH}/orders`} className={`btn btn-sm ${status === 'new' ? 'btn-primary' : 'btn-outline'}`}>New Orders ({count('new')})</Link>
        <Link href={`${ADMIN_PATH}/orders?status=completed`} className={`btn btn-sm ${status === 'completed' ? 'btn-primary' : 'btn-outline'}`}>Completed ({count('completed')})</Link>
      </div>
      {error && <div className="notice">Database error: {error}</div>}
      {!orders.length && !error && <div className="empty">{status === 'new' ? 'No new orders.' : 'No completed orders yet.'}</div>}
      <div className="msg-list">
        {orders.map((o) => (
          <Link key={o.id} href={`${ADMIN_PATH}/orders/${o.id}`} className={`msg order-row ${status === 'new' ? 'unread' : ''}`}>
            <div className="msg-head">
              <div>
                <b>#{o.id} · {o.product_name}</b>
                {o.test && <span className="badge badge-red">Test</span>}
                <div className="msg-subject">{formatPrice(o.amount / 100)} paid</div>
              </div>
              <div className="msg-meta">{orderDate(o.paid_at)}</div>
            </div>
            <p>{o.name} · {o.phone} · {o.city}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
