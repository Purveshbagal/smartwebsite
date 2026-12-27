import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { CategoryIcon, Grid, Search } from '@/components/Icons';
import { CATEGORIES, getCategory } from '@/lib/categories';
import { categoryPath, pageMeta } from '@/lib/seo';
import { categoryCounts, listProducts, safe } from '@/lib/products';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const { category, q } = await searchParams;
  const cat = getCategory(category);
  return pageMeta({
    title: cat ? `${cat.name} in Shevgaon, Ahilyanagar` : 'Laptops, Computers & Accessories in Shevgaon',
    description: `${cat ? cat.desc : 'Laptops, desktops, monitors, printers and accessories.'} See prices and buy at Smart Computer, Shevgaon, Ahilyanagar (Ahmednagar).`,
    path: cat ? categoryPath(cat.slug) : '/products',
    index: !q, // search result pages should not be in Google
  });
}

const SORTS = [
  { v: '', l: 'Recommended' },
  { v: 'newest', l: 'Newest First' },
  { v: 'price-asc', l: 'Price: Low to High' },
  { v: 'price-desc', l: 'Price: High to Low' },
];

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams;
  const cat = getCategory(sp.category);
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const sort = typeof sp.sort === 'string' ? sp.sort : '';

  const [{ data: products, error }, { data: counts }] = await Promise.all([
    safe(() => listProducts({ category: cat?.slug, q, sort }), []),
    safe(() => categoryCounts(), {}),
  ]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const catHref = (slug) => {
    const p = new URLSearchParams();
    if (slug) p.set('category', slug);
    if (q) p.set('q', q);
    if (sort) p.set('sort', sort);
    const s = p.toString();
    return `/products${s ? `?${s}` : ''}`;
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <Link href="/products">Products</Link>
            {cat && (<><span>/</span> <span>{cat.name}</span></>)}
          </nav>
          <h1>{cat ? cat.name : 'All Products'}</h1>
          <p>{cat ? cat.desc : 'Browse our complete range of laptops, desktops and computer accessories.'}</p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container shop-layout">
          <aside className="shop-side">
            <h4>Categories</h4>
            <div className="cat-list">
              <Link href={catHref('')} className={!cat ? 'active' : ''}>
                <span className="cl-name"><Grid size={18} /> All Products</span>
                <span className="n">{total}</span>
              </Link>
              {CATEGORIES.map((c) => (
                <Link key={c.slug} href={catHref(c.slug)} className={cat?.slug === c.slug ? 'active' : ''}>
                  <span className="cl-name"><CategoryIcon name={c.icon} size={18} /> {c.short}</span>
                  <span className="n">{counts[c.slug] || 0}</span>
                </Link>
              ))}
            </div>
          </aside>

          <div>
            <form className="shop-toolbar" action="/products">
              {cat && <input type="hidden" name="category" value={cat.slug} />}
              <div className="search-box">
                <Search size={18} />
                <input name="q" defaultValue={q} className="input" placeholder="Search by name, brand, model, processor…" />
              </div>
              <div className="toolbar-right">
                <select name="sort" defaultValue={sort} className="input select">
                  {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
                </select>
                <button className="btn btn-primary">Apply</button>
              </div>
            </form>

            {error && (
              <div className="notice">
                Products could not be loaded right now. Please try again shortly.
              </div>
            )}

            <p className="result-count">
              Showing <b>{products.length}</b> product{products.length === 1 ? '' : 's'}
              {q && <> for &ldquo;<b>{q}</b>&rdquo;</>}
            </p>

            {products.length ? (
              <div className="product-grid">
                {products.map((p) => <ProductCard key={p.id} p={p} />)}
              </div>
            ) : (
              !error && (
                <div className="empty">
                  <h3>No products found</h3>
                  <p>Try a different category or search — or contact us, we may have it in stock.</p>
                  <Link href="/contact" className="btn btn-primary">Contact Us</Link>
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </>
  );
}
