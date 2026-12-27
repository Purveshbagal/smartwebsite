'use client';

import { useState } from 'react';
import { Lock, Phone, User } from './Icons';

const FIELDS = {
  name: { label: 'Full Name', icon: User, autoComplete: 'name', maxLength: 100 },
  phone: { label: 'Mobile Number', icon: Phone, autoComplete: 'tel', inputMode: 'tel', maxLength: 16, placeholder: '10-digit mobile' },
  username: { label: 'Username', icon: User, autoComplete: 'username', maxLength: 30, autoCapitalize: 'none' },
  password: { label: 'Password', icon: Lock, type: 'password', maxLength: 100 },
};

// Also works as a plain form post, for phones where the page's JavaScript is not running.
export default function AuthForm({ mode, next, initialError = '' }) {
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const isLogin = mode === 'login';
  const url = `/api/customer/${mode}`;

  async function onSubmit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setLoading(true);
    setError('');
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      window.location.replace(data.next); // full load, so the new login cookie is always used
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form method="post" action={url} onSubmit={onSubmit}>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <input type="hidden" name="next" value={next} />
      {(isLogin ? ['username', 'password'] : ['name', 'phone', 'username', 'password']).map((key) => {
        const { label, icon: Icon, ...input } = FIELDS[key];
        return (
          <div className="field" key={key}>
            <label htmlFor={`a-${key}`}>{label}</label>
            <div className="input-icon">
              <Icon size={18} />
              <input
                id={`a-${key}`}
                name={key}
                className="input"
                required
                {...input}
                {...(key === 'password' && { autoComplete: isLogin ? 'current-password' : 'new-password' })}
                {...(key === 'password' && !isLogin && { minLength: 6, placeholder: 'At least 6 characters' })}
              />
            </div>
          </div>
        );
      })}
      <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
        {loading ? 'Please wait…' : isLogin ? 'Login' : 'Create Account'}
      </button>
    </form>
  );
}
