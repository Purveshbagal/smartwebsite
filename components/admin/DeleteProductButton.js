'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Trash } from '../Icons';

export default function DeleteProductButton({ id, name, url, label }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setBusy(true);
    const res = await fetch(url || `/api/admin/products/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || 'Delete failed');
      setBusy(false);
      return;
    }
    router.refresh();
  }

  return (
    <button className="btn btn-danger btn-sm" onClick={onDelete} disabled={busy} title="Delete">
      <Trash size={16} /> {label}
    </button>
  );
}
