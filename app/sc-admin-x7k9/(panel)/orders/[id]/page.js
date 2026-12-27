import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle, Phone, WhatsApp } from '@/components/Icons';
import { getOrder, orderDate } from '@/lib/orders';
import { ADMIN_PATH, formatPrice, imageUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Order Details' };

export default async function AdminOrderPage({ params }) {
  const o = await getOrder(Number((await params).id));
  if (!o) notFound();
  const done = o.status === 'completed';
  const rows = [
    ['Status', done ? `Completed on ${orderDate(o.completed_at)}` : 'New order'],
    ['Product', o.product_name],
    ['Amount paid', formatPrice(o.amount / 100)],
    ['Order date', orderDate(o.paid_at)],
    ['Customer name', o.name],
    ['Mobile', o.phone],
    ['Address', o.address],
    ['City / Village', o.city],
    ['PIN code', o.pincode],
    ['Username', o.customer?.username],
    ['Payment ID', o.payment_id],
    ['Razorpay order', o.razorpay_order_id],
  ].filter(([, v]) => v);

  return (
    <>
      <div className="admin-top">
        <div>
          <h1>Order #{o.id}</h1>
          <Link href={`${ADMIN_PATH}/orders${done ? '?status=completed' : ''}`} className="muted">← Back to orders</Link>
        </div>
      </div>
      {o.test && <div className="notice">This is a test order. No real money was received.</div>}
      <div className="form-section">
        {o.product?.main_image && <img src={imageUrl(o.product.main_image)} alt="" className="order-photo" />}
        <table className="spec-table order-table">
          <tbody>
            {rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
          </tbody>
        </table>
        <div className="order-actions">
          <form method="post" action={`/api/admin/orders/${o.id}`}>
            <input type="hidden" name="status" value={done ? 'new' : 'completed'} />
            <button className={`btn ${done ? 'btn-outline' : 'btn-primary'}`}>
              {done ? 'Move back to New' : <><CheckCircle size={18} /> Complete Order</>}
            </button>
          </form>
          <a href={`tel:+91${o.phone}`} className="btn btn-outline"><Phone size={16} /> Call</a>
          <a href={`https://wa.me/91${o.phone}`} target="_blank" rel="noreferrer" className="btn btn-whatsapp"><WhatsApp size={16} /> WhatsApp</a>
        </div>
      </div>
    </>
  );
}
