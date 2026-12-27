import { NextResponse } from 'next/server';
import { markPaid } from '@/lib/orders';
import { isValidSignature, paymentsEnabled } from '@/lib/razorpay';

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body || {};

  if (![orderId, paymentId, signature].every((v) => typeof v === 'string' && v)) {
    return NextResponse.json({ error: 'Missing payment details' }, { status: 400 });
  }
  if (!paymentsEnabled()) return NextResponse.json({ error: 'Online payment is not available right now.' }, { status: 503 });
  if (!isValidSignature({ orderId, paymentId, signature })) {
    console.warn('[razorpay] signature mismatch');
    return NextResponse.json({ error: 'Payment could not be verified' }, { status: 400 });
  }
  try {
    const orderNo = await markPaid(orderId, paymentId);
    if (!orderNo) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    return NextResponse.json({ ok: true, order_no: orderNo });
  } catch (e) {
    console.error('[orders] could not save paid order', orderId, paymentId, e);
    return NextResponse.json({ error: 'Could not save the order' }, { status: 500 });
  }
}
