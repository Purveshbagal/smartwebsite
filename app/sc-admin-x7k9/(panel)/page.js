import Link from 'next/link';
import DeleteProductButton from '@/components/admin/DeleteProductButton';
import { CategoryIcon, Edit, Eye, Grid, ImageIcon, Plus } from '@/components/Icons';
import { CATEGORIES, getCategory } from '@/lib/categories';
import { categoryCounts, listProducts, safe } from '@/lib/products';
import { ADMIN_PATH, formatPrice, imageUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard({ searchParams }) {
  const sp = await searchParams;
  const cat = getCategory(sp.category);
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const [{ data: products, error }, { data: counts }] = await Promise.all([
    safe(() => listProducts({ category: cat?.slug, q, sort: 'newest' }), []),
    safe(() => categoryCounts(), {}),
  ]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="admin-top">
        <div>
          <h1>Products</h1>
          <p className="muted">Manage all products shown on the website.</p>
        </div>
        <Link href={`${ADMIN_PATH}/products/new`} className="btn btn-primary">
          <Plus size={18} /> Add New Product
        </Link>
      </div>

      {error && (
        <div className="notice">
          Could not read product data (<b>{error}</b>). Check the <code>data/db.json</code> file.
        </div>
      )}

      <div className="stats">
        <Link href={ADMIN_PATH} className={`stat-card ${!cat ? 'on' : ''}`}>
          <span className="ic"><Grid size={20} /></span>
          <span><strong>{total}</strong><small>All Products</small></span>
        </Link>
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`${ADMIN_PATH}?category=${c.slug}`} className={`stat-card ${cat?.slug === c.slug ? 'on' : ''}`}>
            <span className="ic"><CategoryIcon name={c.icon} size={20} /></span>
            <span><strong>{counts[c.slug] || 0}</strong><small>{c.short}</small></span>
          </Link>
        ))}
      </div>

      <form className="admin-search" action={ADMIN_PATH}>
        {cat && <input type="hidden" name="category" value={cat.slug} />}
        <input name="q" defaultValue={q} className="input" placeholder="Search products…" />
        <button className="btn btn-outline">Search</button>
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="t-product">
                    {p.main_image ? <img src={imageUrl(p.main_image)} alt="" className="thumb" /> : <span className="thumb"><ImageIcon size={20} /></span>}
                    <span>
                      <b>{p.name}</b>
                      <small>{[p.brand, p.processor, p.ram, p.storage].filter(Boolean).join(' · ')}</small>
                    </span>
                  </div>
                </td>
                <td><span className="badge">{getCategory(p.category)?.short || p.category}</span></td>
                <td className="nowrap">{formatPrice(p.price) || <span className="muted">—</span>}</td>
                <td>
                  <div className="t-status">
                    {p.in_stock ? <span className="badge badge-green">In Stock</span> : <span className="badge badge-red">Sold Out</span>}
                    {p.featured ? <span className="badge badge-amber">⭐ Highlight</span> : null}
                  </div>
                </td>
                <td>
                  <div className="actions">
                    <a href={`/products/${p.slug}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" title="View">
                      <Eye size={16} />
                    </a>
                    <Link href={`${ADMIN_PATH}/products/${p.id}/edit`} className="btn btn-outline btn-sm">
                      <Edit size={16} /> Edit
                    </Link>
                    <DeleteProductButton id={p.id} name={p.name} />
                  </div>
                </td>
              </tr>
            ))}
            {!products.length && (
              <tr>
                <td colSpan={5} className="table-empty">
                  No products yet. <Link href={`${ADMIN_PATH}/products/new`}>Add your first product →</Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
