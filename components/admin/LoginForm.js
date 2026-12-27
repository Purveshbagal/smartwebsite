'use client';

import { useState } from 'react';
import { ADMIN_PATH } from '@/lib/site';
import { Lock, User } from '../Icons';

export default function LoginForm({ initialError = '' }) {
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Login failed');
      window.location.replace(ADMIN_PATH); // full load, so the new login cookie is always used
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form method="post" action="/api/admin/login" onSubmit={onSubmit}>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="field">
        <label htmlFor="u">Username</label>
        <div className="input-icon">
          <User size={18} />
          <input id="u" name="username" className="input" required autoComplete="username" autoFocus />
        </div>
      </div>
      <div className="field">
        <label htmlFor="p">Password</label>
        <div className="input-icon">
          <Lock size={18} />
          <input id="p" name="password" type="password" className="input" required autoComplete="current-password" />
        </div>
      </div>
      <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
        {loading ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  );
}
