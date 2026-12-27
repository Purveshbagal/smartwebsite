import Link from 'next/link';
import { notFound } from 'next/navigation';
import BuyNow from '@/components/BuyNow';
import JsonLd from '@/components/JsonLd';
import Gallery from '@/components/Gallery';
import ProductCard from '@/components/ProductCard';
import { Camera, CheckCircle, Cpu, ImageIcon, Phone, Shield, SpecIcon, Wrench, WhatsApp } from '@/components/Icons';
import { fieldsFor, getCategory } from '@/lib/categories';
import { getProductBySlug, getProductImages, listProducts } from '@/lib/products';
import { canBuy } from '@/lib/razorpay';
import { pageMeta, productData } from '@/lib/seo';
import { SITE, formatPrice, imageUrl, waLink } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const p = await getProductBySlug(slug);
    if (!p) return { title: 'Product not found' };
    const price = formatPrice(p.price);
    const specs = [p.processor, p.ram, p.storage, p.resolution].filter(Boolean).join(', ');
    return pageMeta({
      title: p.name,
      description: `${p.name}${price ? ` at ${price}` : ''}${specs ? `. ${specs}` : ''}. Buy at Smart Computer, Shevgaon, Ahilyanagar (Ahmednagar).`,
      path: `/products/${p.slug}`,
      image: imageUrl(p.main_image),
    });
  } catch {
    return { title: 'Product' };
  }
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const [images, related] = await Promise.all([
    getProductImages(p.id),
    listProducts({ category: p.category, limit: 4, excludeId: p.id }),
  ]);

  const cat = getCategory(p.category);
  const fields = fieldsFor(p.category).filter((f) => p[f.key]);
  const quick = fields.filter((f) => ['processor', 'ram', 'storage', 'resolution'].includes(f.key));
  const quickSpecs = quick.length ? quick : fields.slice(0, 4);
  const price = formatPrice(p.price);
  const mrp = formatPrice(p.mrp);
  const off = p.mrp && p.price && Number(p.mrp) > Number(p.price) ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const enquiry = `Hi Smart Computer, I am interested in: ${p.name}${p.model ? ` (${p.model})` : ''}. Is it available?`;

  return (
    <>
      <JsonLd data={productData(p, cat, images.map((i) => i.image))} />
      <section className="pd-crumbs">
        <div className="container">
          <nav className="breadcrumb dark">
            <Link href="/">Home</Link> <span>/</span>
            <Link href="/products">Products</Link> <span>/</span>
            <Link href={`/products?category=${p.category}`}>{cat?.short}</Link> <span>/</span>
            <span>{p.name}</span>
          </nav>
        </div>
      </section>

      <section className="section section-tight pd">
        <div className="container">
          {/* ===== TOP: product image on white + key info ===== */}
          <div className="pd-top">
            <div className="pd-image">
              {p.main_image ? <img src={imageUrl(p.main_image)} alt={p.name} /> : <ImageIcon size={64} className="muted-icon" />}
            </div>

            <div className="pd-info">
              <div className="pd-badges">
                <span className="badge">{cat?.name}</span>
                {p.in_stock ? <span className="badge badge-green">● In Stock</span> : <span className="badge badge-red">Sold Out</span>}
              </div>
              <h1>{p.name}</h1>
              {(p.brand || p.model) && <p className="pd-sub">{[p.brand, p.model].filter(Boolean).join(' · ')}</p>}

              <div className="pd-price">
                {price ? (
                  <>
                    <span className="now">{price}</span>
                    {off > 0 && (
                      <>
                        <del>{mrp}</del>
                        <span className="badge badge-green">{off}% OFF</span>
                      </>
                    )}
                  </>
                ) : (
                  <span className="now ask">Call for Best Price</span>
                )}
              </div>

              {quickSpecs.length > 0 && (
                <div className="quick-specs">
                  {quickSpecs.map((f) => (
                    <div className="qs" key={f.key}>
                      <span className="ic"><SpecIcon name={f.icon} size={18} /></span>
                      <span>
                        <small>{f.label}</small>
                        <b>{p[f.key]}</b>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pd-actions">
                {canBuy(p) && <BuyNow productId={p.id} />}
                <a href={waLink(enquiry)} target="_blank" rel="noreferrer" className="btn btn-whatsapp btn-lg">
                  <WhatsApp size={20} /> Enquire on WhatsApp
                </a>
                <a href={`tel:${SITE.phoneRaw}`} className="btn btn-outline btn-lg">
                  <Phone size={18} /> Call Now
                </a>
              </div>

              <ul className="pd-trust">
                <li><CheckCircle size={16} /> Quality Checked</li>
                <li><Shield size={16} /> {p.warranty ? `${p.warranty} Warranty` : 'Warranty Support'}</li>
                <li><Wrench size={16} /> After-Sales Service</li>
              </ul>
            </div>
          </div>

          {/* ===== SPECIFICATIONS ===== */}
          {fields.length > 0 && (
            <div className="pd-block">
              <h2><Cpu size={24} /> Specifications</h2>
              <div className="spec-wrap">
                <table className="spec-table">
                  <tbody>
                    <tr><th>Product Name</th><td>{p.name}</td></tr>
                    {fields.map((f) => (
                      <tr key={f.key}><th>{f.label}</th><td>{p[f.key]}</td></tr>
                    ))}
                    <tr><th>Category</th><td>{cat?.name}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {p.description && (
            <div className="pd-block">
              <h2>Description</h2>
              <div className="pd-desc">{p.description}</div>
            </div>
          )}

          {/* ===== ORIGINAL PHOTOS ===== */}
          {images.length > 0 && (
            <div className="pd-block">
              <h2><Camera size={24} /> Original Photos</h2>
              <p className="pd-block-sub">Real photos of the actual product — what you see is what you get.</p>
              <Gallery images={images.map((i) => imageUrl(i.image))} alt={p.name} />
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="head-row">
              <div className="section-head left">
                <span className="kicker">You may also like</span>
                <h2>Similar Products</h2>
              </div>
            </div>
            <div className="product-grid">
              {related.map((r) => <ProductCard key={r.id} p={r} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
