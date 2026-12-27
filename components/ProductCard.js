import Link from 'next/link';
import { getCategory } from '@/lib/categories';
import { canBuy } from '@/lib/razorpay';
import { formatPrice, imageUrl } from '@/lib/site';
import BuyNow from './BuyNow';
import { ArrowRight, ImageIcon } from './Icons';

export default function ProductCard({ p }) {
  const cat = getCategory(p.category);
  const price = formatPrice(p.price);
  const mrp = formatPrice(p.mrp);
  const specs = [p.processor, p.ram, p.storage].filter(Boolean);
  if (!specs.length && p.brand) specs.push(p.brand);

  return (
    <div className="p-card">
      <Link href={`/products/${p.slug}`} className="p-card-link">
        <div className="p-card-img">
          <div className="badges">
            {p.category === 'new-laptop' && <span className="badge badge-dark">New</span>}
            {p.featured ? <span className="badge badge-hot">Hot</span> : null}
            {!p.in_stock && <span className="badge badge-red">Sold Out</span>}
          </div>
          {p.main_image ? (
            <img src={imageUrl(p.main_image)} alt={p.name} loading="lazy" />
          ) : (
            <ImageIcon size={48} className="muted-icon" />
          )}
        </div>
        <div className="p-card-body">
          <span className="p-card-cat">{cat?.short || p.category}</span>
          <h3>{p.name}</h3>
          {specs.length > 0 && (
            <div className="p-card-specs">
              {specs.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          )}
          <div className="p-card-foot">
            {price ? (
              <span className="price">
                {price}
                {mrp && Number(p.mrp) > Number(p.price) && <del>{mrp}</del>}
              </span>
            ) : (
              <span className="price-ask">Call for Price</span>
            )}
            <span className="link-arrow">
              Details <ArrowRight size={16} />
            </span>
          </div>
        </div>
      </Link>
      {canBuy(p) && <BuyNow productId={p.id} className="p-card-buy" />}
    </div>
  );
}
