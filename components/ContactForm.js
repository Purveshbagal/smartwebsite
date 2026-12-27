'use client';

import { useState } from 'react';
import { Send } from './Icons';

export default function ContactForm({ defaultSubject = '' }) {
  const [status, setStatus] = useState({ state: 'idle', msg: '' });

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus({ state: 'sending', msg: '' });
    const body = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not send message');
      form.reset();
      setStatus({ state: 'done', msg: 'Thank you! We have received your message and will contact you soon.' });
    } catch (err) {
      setStatus({ state: 'error', msg: err.message });
    }
  }

  return (
    <form onSubmit={onSubmit} className="form-card">
      <h3>Send us a message</h3>
      <p className="form-sub">We usually reply within a few hours.</p>
      {status.state === 'done' && <div className="alert alert-success">{status.msg}</div>}
      {status.state === 'error' && <div className="alert alert-error">{status.msg}</div>}
      <div className="form-row">
        <div className="field">
          <label htmlFor="c-name">Full Name *</label>
          <input id="c-name" name="name" className="input" required maxLength={120} placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor="c-phone">Phone Number *</label>
          <input id="c-phone" name="phone" className="input" required maxLength={20} placeholder="10-digit mobile" inputMode="tel" />
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" className="input" maxLength={160} placeholder="you@example.com" />
        </div>
        <div className="field">
          <label htmlFor="c-subject">Subject</label>
          <input id="c-subject" name="subject" className="input" maxLength={200} defaultValue={defaultSubject} placeholder="Laptop enquiry, repair…" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="c-message">Message *</label>
        <textarea id="c-message" name="message" className="input" required maxLength={3000} placeholder="Tell us what you are looking for — budget, usage, specs…" />
      </div>
      <button className="btn btn-primary btn-lg btn-block" disabled={status.state === 'sending'}>
        <Send size={18} /> {status.state === 'sending' ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}
