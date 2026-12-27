import { paidPaymentId, isTestMode } from './razorpay';
import { nextId, readDb, updateDb } from './store';

// pending = payment not finished (never shown as an order), new = paid, completed = handed over to the customer.
const DAY = 24 * 60 * 60 * 1000;
const isOrder = (o) => o.status !== 'pending';
const byNewest = (a, b) => b.id - a.id;

export function addPendingOrder(data) {
  return updateDb((db) => {
    // Forget payments that were started but never finished.
    db.orders = db.orders.filter((o) => isOrder(o) || Date.now() - Date.parse(o.created_at) < 7 * DAY);
    const id = nextId(db, 'orders');
    db.orders.push({ id, ...data, test: isTestMode(), status: 'pending', payment_id: null, created_at: new Date().toISOString(), paid_at: null, completed_at: null });
    return id;
  });
}

// Safe to call twice for the same payment.
export function markPaid(razorpayOrderId, paymentId) {
  return updateDb((db) => {
    const o = db.orders.find((x) => x.razorpay_order_id === razorpayOrderId);
    if (!o) return null;
    if (o.status === 'pending') Object.assign(o, { status: 'new', payment_id: paymentId, paid_at: new Date().toISOString() });
    return o.id;
  });
}

export function setOrderStatus(id, status) {
  return updateDb((db) => {
    const o = db.orders.find((x) => x.id === id && isOrder(x));
    if (!o) return false;
    Object.assign(o, { status, completed_at: status === 'completed' ? new Date().toISOString() : null });
    return true;
  });
}

/**
 * If the buyer paid but the browser closed before telling us, the order would stay hidden.
 * So recent unfinished ones are checked with Razorpay (each at most once a minute).
 */
const checked = (globalThis.__scOrderChecks ??= new Map());
async function recoverPaid(orders) {
  const now = Date.now();
  const list = orders
    .filter((o) => o.status === 'pending' && o.test === isTestMode() && now - Date.parse(o.created_at) < 3 * DAY)
    .filter((o) => now - (checked.get(o.id) || 0) > 60000)
    .sort(byNewest)
    .slice(0, 10);
  const found = await Promise.all(
    list.map(async (o) => {
      checked.set(o.id, now);
      const paymentId = await paidPaymentId(o.razorpay_order_id);
      return paymentId ? markPaid(o.razorpay_order_id, paymentId) : null;
    })
  );
  return found.some(Boolean);
}

export async function listOrders({ customerId } = {}) {
  const mine = (db) => db.orders.filter((o) => !customerId || o.customer_id === customerId);
  let db = await readDb();
  if (await recoverPaid(mine(db))) db = await readDb();
  return mine(db)
    .filter(isOrder)
    .sort(byNewest)
    .map((o) => ({ ...o, product: db.products.find((p) => p.id === o.product_id) || null }));
}

export async function getOrder(id) {
  const db = await readDb();
  const o = db.orders.find((x) => x.id === id && isOrder(x));
  return o ? { ...o, product: db.products.find((p) => p.id === o.product_id) || null, customer: db.customers.find((c) => c.id === o.customer_id) || null } : null;
}

export async function newOrderCount() {
  return (await readDb()).orders.filter((o) => o.status === 'new').length;
}

// Address of the customer's last order, to fill the next form.
export async function lastAddress(customerId) {
  const o = (await readDb()).orders.filter((x) => x.customer_id === customerId).sort(byNewest)[0];
  return o ? { name: o.name, phone: o.phone, address: o.address, city: o.city, pincode: o.pincode } : null;
}

export const orderDate = (v) => new Date(v).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
