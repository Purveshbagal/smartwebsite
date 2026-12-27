'use client';

import { useState } from 'react';
import { SITE } from '@/lib/site';
import { Lock } from './Icons';

const CHECKOUT_JS = 'https://checkout.razorpay.com/v1/checkout.js';
let checkoutScript;

// Loads Razorpay only when someone presses Pay, so normal pages stay fast.
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  checkoutScript ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = CHECKOUT_JS;
    s.onload = resolve;
    s.onerror = () => {
      checkoutScript = undefined;
      s.remove();
      reject(new Error('Could not open the payment window. Please check your internet and try again.'));
    };
    document.body.appendChild(s);
  });
  return checkoutScript;
}

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && data.login) window.location.assign(data.login);
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

export default function CheckoutForm({ productId, productName, price, details }) {
  const [status, setStatus] = useState({ state: 'idle', msg: '' });
  const busy = status.state === 'busy';

  async function onPaid(r) {
    setStatus({ state: 'busy', msg: '' });
    try {
      const { order_no } = await post('/api/verify-payment', {
        razorpay_order_id: r.razorpay_order_id,
        razorpay_payment_id: r.razorpay_payment_id,
        razorpay_signature: r.razorpay_signature,
      });
      window.location.replace(`/orders?placed=${order_no}`);
    } catch {
      // Money may already have been taken, so do not invite a second payment.
      setStatus({
        state: 'unverified',
        msg: `We could not confirm your payment yet. Please do not pay again. Check My Orders after a minute, or contact us on ${SITE.phone}. Payment ID: ${r.razorpay_payment_id}`,
      });
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setStatus({ state: 'busy', msg: '' });
    try {
      const [order] = await Promise.all([post('/api/create-order', { ...form, product_id: productId }), loadCheckout()]);
      let paid = false;
      let failure = '';
      const checkout = new window.Razorpay({
        key: order.key_id,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency,
        name: SITE.name,
        description: productName.slice(0, 250),
        prefill: { name: form.name, contact: order.contact },
        theme: { color: '#1d5cff' },
        handler: (r) => {
          paid = true;
          onPaid(r);
        },
        modal: {
          ondismiss: () => {
            if (!paid) setStatus({ state: 'error', msg: `${failure || 'Payment cancelled.'} Your order is not placed.` });
          },
        },
      });
      // Razorpay keeps its window open after a failure so the buyer can retry; the message shows once it is closed.
      checkout.on('payment.failed', (r) => {
        failure = `Payment failed. ${r.error?.description || 'Please try again.'}`;
      });
      checkout.open();
    } catch (err) {
      setStatus({ state: 'error', msg: err.message });
    }
  }

  return (
    <form method="post" onSubmit={onSubmit}>
      <div className="form-row">
        <div className="field">
          <label htmlFor="o-name">Full Name *</label>
          <input id="o-name" name="name" className="input" required maxLength={100} autoComplete="name" defaultValue={details.name} />
        </div>
        <div className="field">
          <label htmlFor="o-phone">Mobile Number *</label>
          <input id="o-phone" name="phone" className="input" required maxLength={16} inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" defaultValue={details.phone} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="o-address">Full Address *</label>
        <textarea id="o-address" name="address" className="input" required maxLength={400} autoComplete="street-address" placeholder="House no., road, area, landmark" defaultValue={details.address} />
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="o-city">City / Village *</label>
          <input id="o-city" name="city" className="input" required maxLength={80} defaultValue={details.city} />
        </div>
        <div className="field">
          <label htmlFor="o-pin">PIN Code *</label>
          <input id="o-pin" name="pincode" className="input" required inputMode="numeric" pattern="[1-9][0-9]{5}" title="6-digit PIN code" maxLength={6} autoComplete="postal-code" defaultValue={details.pincode} />
        </div>
      </div>
      {status.msg && <div className="alert alert-error" role="alert">{status.msg}</div>}
      {status.state !== 'unverified' && (
        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>
          <Lock size={18} /> {busy ? 'Please wait…' : `Pay ${price}`}
        </button>
      )}
    </form>
  );
}
