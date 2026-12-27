import { NextResponse } from 'next/server';
import { cleanPhone, getCustomer } from '@/lib/customers';
import { addPendingOrder } from '@/lib/orders';
import { getProductById } from '@/lib/products';
import { MIN_AMOUNT, createOrder, paymentsEnabled, toPaise } from '@/lib/razorpay';

const fail = (error, status) => NextResponse.json({ error }, { status });

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// The browser sends the product id and delivery details. The amount always comes from our own data, so it cannot be changed by the buyer.
export async function POST(req) {
  const body = await req.json().catch(() => null);
  const id = Number(body?.product_id);
  if (!Number.isInteger(id) || id < 1) return fail('Invalid request', 400);
  if (!paymentsEnabled()) return fail('Online payment is not available right now. Please call or WhatsApp us.', 503);

  const details = {
    name: text(body.name, 100),
    phone: cleanPhone(body.phone),
    address: text(body.address, 400),
    city: text(body.city, 80),
    pincode: text(body.pincode, 10),
  };

  try {
    const customer = await getCustomer();
    if (!customer) {
      return NextResponse.json({ error: 'Please login first.', login: `/login?next=${encodeURIComponent(`/checkout/${id}`)}` }, { status: 401 });
    }
    if (!details.name || !details.address || !details.city) return fail('Please fill your name, address and city.', 400);
    if (!details.phone) return fail('Please enter a valid 10-digit mobile number.', 400);
    if (!/^[1-9]\d{5}$/.test(details.pincode)) return fail('Please enter a valid 6-digit PIN code.', 400);

    const p = await getProductById(id);
    if (!p) return fail('Product not found', 404);
    if (!p.in_stock) return fail('Sorry, this product is sold out.', 409);
    const amount = toPaise(p.price);
    if (amount < MIN_AMOUNT) return fail('Please call us for the price of this product.', 400);

    const order = await createOrder({
      amount,
      receipt: `p${p.id}-${Date.now()}`,
      notes: { product_id: String(p.id), product: p.name.slice(0, 250) },
    });
    // Saved as "pending"; it becomes a real order only after the payment is confirmed.
    await addPendingOrder({
      customer_id: customer.id,
      product_id: p.id,
      product_name: p.name,
      amount,
      ...details,
      razorpay_order_id: order.order_id,
    });
    return NextResponse.json({ ...order, contact: `+91${details.phone}` });
  } catch (e) {
    console.error('[razorpay] create order:', e?.statusCode || '', e?.error?.description || e?.message);
    if (e?.statusCode === 401) return fail('Online payment is not set up correctly. Please call or WhatsApp us.', 401);
    return fail('Could not start the payment. Please try again, or call or WhatsApp us.', 500);
  }
}
