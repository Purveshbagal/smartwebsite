import crypto from 'crypto';
import Razorpay from 'razorpay';

// Server only: the key secret must never reach the browser.
const keys = () => ({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });

export const MIN_AMOUNT = 100; // paise

export const paymentsEnabled = () => Boolean(keys().key_id && keys().key_secret);

export const toPaise = (price) => Math.round(Number(price || 0) * 100);

// Online payment is offered only for in-stock products that have a price.
export const canBuy = (p) => paymentsEnabled() && Boolean(p.in_stock) && toPaise(p.price) >= MIN_AMOUNT;

export async function createOrder({ amount, receipt, notes }) {
  const order = await new Razorpay(keys()).orders.create({ amount, currency: 'INR', receipt, notes, payment_capture: true });
  return { order_id: order.id, amount: order.amount, currency: order.currency, key_id: keys().key_id };
}

export function isValidSignature({ orderId, paymentId, signature }) {
  const expected = crypto.createHmac('sha256', keys().key_secret).update(`${orderId}|${paymentId}`).digest();
  const given = Buffer.from(signature, 'hex');
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export const isTestMode = () => (keys().key_id || '').startsWith('rzp_test_');

// Asks Razorpay whether an order was paid. Returns the payment id, or null if it was not (or Razorpay did not answer in time).
export async function paidPaymentId(orderId) {
  if (!paymentsEnabled()) return null;
  try {
    const timeout = new Promise((resolve) => setTimeout(resolve, 4000, null));
    const res = await Promise.race([new Razorpay(keys()).orders.fetchPayments(orderId), timeout]);
    return res?.items?.find((p) => p.status === 'captured')?.id || null;
  } catch (e) {
    console.warn('[razorpay] check order:', e?.error?.description || e?.message);
    return null;
  }
}
