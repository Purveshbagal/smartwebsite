import Link from 'next/link';
import Faq from '@/components/Faq';
import HighlightSlider from '@/components/HighlightSlider';
import OwnerCard from '@/components/OwnerCard';
import ProductCard from '@/components/ProductCard';
import { ArrowRight, Award, CategoryIcon, CheckCircle, Clock, MapPin, Phone, Rupee, Shield, Wrench } from '@/components/Icons';
import { CATEGORIES, fieldsFor, getCategory } from '@/lib/categories';
import { categoryCounts, listProducts, safe } from '@/lib/products';
import { HOME_DESCRIPTION, HOME_TITLE, pageMeta } from '@/lib/seo';
import { SITE, formatPrice, imageUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = pageMeta({ title: { absolute: HOME_TITLE }, description: HOME_DESCRIPTION, path: '/' });

const TRUST = [
  { icon: CheckCircle, title: 'Quality Tested', text: '40+ point check' },
  { icon: Shield, title: 'Warranty', text: 'On every system' },
  { icon: Rupee, title: 'Best Price', text: 'Honest pricing' },
  { icon: Wrench, title: 'On-Site Service', text: 'Available' },
];

const FEATURES = [
  { icon: CheckCircle, title: '40+ Point Quality Check', text: 'Every second-hand laptop & desktop is tested — battery, screen, keyboard, ports and performance.' },
  { icon: Shield, title: 'Warranty Included', text: 'Shop warranty on refurbished systems and company warranty on new laptops.' },
  { icon: Rupee, title: 'Best Price Guaranteed', text: 'Transparent pricing and the best configuration for your budget.' },
  { icon: Wrench, title: 'After-Sales Support', text: 'Upgrades, repairs and software installation — we are here after you buy.' },
];

const FAQ = [
  { q: 'Where is Smart Computer in Shevgaon?', a: `We are at ${SITE.address}. The shop is open every day from 9:30 AM to 8:00 PM.` },
  { q: 'Do you sell second-hand laptops?', a: 'Yes. We sell quality-checked second-hand laptops as well as new laptops. The price, condition and warranty are written on each product page.' },
  { q: 'What else can I buy?', a: 'Desktops, monitors, printers, printer ink and accessories such as keyboards, mouse, chargers, RAM and SSD.' },
  { q: 'Do you provide on-site service?', a: `Yes, on-site service is available. Call us on ${SITE.phone} to ask about your area.` },
  { q: 'Can I buy online?', a: 'Yes. Open a product, press Buy Now, fill your details and pay online. You can also call or WhatsApp us first.' },
];

const SLIDE_SPEC_KEYS = ['processor', 'ram', 'storage', 'resolution'];

function toSlide(p) {
  const fields = fieldsFor(p.category).filter((f) => p[f.key]);
  const preferred = fields.filter((f) => SLIDE_SPEC_KEYS.includes(f.key));
  const specs = (preferred.length ? preferred : fields).slice(0, 4);
  const off = p.mrp && p.price && Number(p.mrp) > Number(p.price) ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  return {
    slug: p.slug,
    name: p.name,
    cat: getCategory(p.category)?.short || '',
    image: imageUrl(p.main_image),
    specs: specs.map((f) => ({ label: f.key === 'resolution' ? 'Display' : f.label, value: p[f.key], icon: f.icon })),
    price: formatPrice(p.price),
    mrp: off > 0 ? formatPrice(p.mrp) : null,
    off,
  };
}

export default async function HomePage() {
  const [{ data: products, error }, { data: counts }, { data: highlighted }] = await Promise.all([
    safe(() => listProducts({ limit: 4 }), []),
    safe(() => categoryCounts(), {}),
    safe(() => listProducts({ highlighted: true, sort: 'newest', limit: 10 }), []),
  ]);

  return (
    <>
      {/* ===== HERO — real shop photo ===== */}
      <section className="hero">
        <div className="hero-bg">
          <img
            src="/images/shop-front-1600.webp"
            srcSet="/images/shop-front-800.webp 800w, /images/shop-front-1600.webp 1600w"
            sizes="100vw"
            alt="Smart Computer shop in Shevgaon, Ahilyanagar"
            fetchPriority="high"
          />
        </div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <Award size={14} /> Sales &amp; Service · On-Site Service Available
            </span>
            <h1>
              Computer &amp; Laptop Shop in <span>Shevgaon</span>
            </h1>
            <p className="lead">
              Quality-checked second-hand &amp; new laptops, desktops and every computer accessory — with warranty
              and genuine after-sales support.
            </p>
            <div className="hero-ctas">
              <Link href="/products" className="btn btn-primary btn-lg">
                View Products <ArrowRight size={16} />
              </Link>
              <a href={`tel:${SITE.phoneRaw}`} className="btn btn-ghost-light btn-lg">
                <Phone size={16} /> Call Now
              </a>
            </div>
            <div className="hero-stats">
              <div><strong>10,000+</strong><span>Happy Customers</span></div>
              <div><strong>40+</strong><span>Quality Checks</span></div>
              <div><strong>1 Year</strong><span>Warranty</span></div>
            </div>
          </div>

          <div className="hero-photo">
            <img
              src="/images/laptops-900.webp"
              srcSet="/images/laptops-560.webp 560w, /images/laptops-900.webp 900w"
              sizes="380px"
              alt="HP and Dell laptops at Smart Computers"
            />
            <div className="float-card fc-1">
              <span className="ic ic-green"><Shield size={16} /></span>
              <span>Warranty Included<small>On every system</small></span>
            </div>
            <div className="float-card fc-2">
              <span className="ic"><CheckCircle size={16} /></span>
              <span>Quality Tested<small>HP · Dell · Lenovo</small></span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TRUST STRIP ===== */}
      <div className="trust-strip">
        <div className="container trust-inner">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <div key={title} className="trust-item">
              <span className="ic"><Icon size={19} /></span>
              <span><b>{title}</b><small>{text}</small></span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== HIGHLIGHT BANNER (admin ticks "Highlight") ===== */}
      {highlighted.length > 0 && (
        <section className="hl-section">
          <div className="container">
            <HighlightSlider items={highlighted.map(toSlide)} />
          </div>
        </section>
      )}

      {/* ===== CATEGORIES ===== */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="kicker">Shop by Category</span>
            <h2>Find exactly what you need</h2>
            <p>Budget-friendly refurbished machines, brand-new laptops and accessories.</p>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={`/products?category=${c.slug}`} className="cat-card">
                <span className="ic"><CategoryIcon name={c.icon} /></span>
                <h3>{c.name}</h3>
                <p>{c.desc}</p>
                <span className="count">
                  {counts[c.slug] || 0} Products <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== LATEST PRODUCTS ===== */}
      <section className="section section-alt">
        <div className="container">
          <div className="head-row">
            <div className="section-head left">
              <span className="kicker">Latest Arrivals</span>
              <h2>Featured Products</h2>
              <p>Fresh stock, checked and ready to go.</p>
            </div>
            <Link href="/products" className="btn btn-outline">
              View All <ArrowRight size={15} />
            </Link>
          </div>
          {error ? (
            <div className="notice">Products could not be loaded right now. Please try again shortly.</div>
          ) : products.length ? (
            <div className="product-grid home-products">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          ) : (
            <div className="empty">New stock coming soon. Call us for the latest available models!</div>
          )}
        </div>
      </section>

      {/* ===== VISIT OUR STORE ===== */}
      <section className="section">
        <div className="container store-grid">
          <div className="store-photos">
            <img src="/images/shop-inside-1600.webp" srcSet="/images/shop-inside-800.webp 800w, /images/shop-inside-1600.webp 1600w" sizes="(max-width: 640px) 82vw, 600px" alt="Inside Smart Computers store" loading="lazy" />
            <img src="/images/shop-front-800.webp" alt="Smart Computers sales and service counter" loading="lazy" />
            <img src="/images/laptops-560.webp" alt="Laptops available at the store" loading="lazy" />
          </div>
          <div className="store-info">
            <div className="prose">
              <span className="kicker">Visit Our Store</span>
              <h2>See it, test it, then buy it</h2>
              <p>
                Walk into our store to check laptops, desktops, monitors, printers and accessories in person. Our team
                will help you pick the right machine for your work and budget.
              </p>
            </div>
            <ul className="store-list">
              <li><span className="ic"><MapPin size={17} /></span><span><small>Address</small>{SITE.address}</span></li>
              <li><span className="ic"><Clock size={17} /></span><span><small>Open</small>{SITE.hours}</span></li>
            </ul>
            <div className="store-actions">
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`} target="_blank" rel="noreferrer" className="btn btn-primary">
                <MapPin size={16} /> Get Directions
              </a>
              <a href={`tel:${SITE.phoneRaw}`} className="btn btn-outline">
                <Phone size={16} /> {SITE.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== OWNER ===== */}
      <OwnerCard className="owner-section" />

      {/* ===== WHY US ===== */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <span className="kicker">Why Smart Computer</span>
            <h2>Buy with complete confidence</h2>
          </div>
          <div className="feature-grid">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="feature">
                <span className="ic"><Icon /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Not sure which laptop to buy?</h2>
              <p>Tell us your budget and usage — we&apos;ll suggest the perfect machine.</p>
            </div>
            <div className="cta-actions">
              <Link href="/contact" className="btn btn-white btn-lg">Get Free Advice</Link>
              <a href={`tel:${SITE.phoneRaw}`} className="btn btn-ghost-light btn-lg"><Phone size={16} /> Call Us</a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== LOCAL SHOP + QUESTIONS ===== */}
      <section className="section">
        <div className="container seo-local">
          <div className="prose">
            <span className="kicker">Your Local Computer Shop</span>
            <h2>Computer shop in Shevgaon, Ahilyanagar (Ahmednagar)</h2>
            <p>
              Smart Computer is a computer and laptop shop on Meri Road, Shevgaon. Customers from Shevgaon and across
              Ahilyanagar district (earlier called Ahmednagar) come to us for laptops, desktops, monitors, printers and
              accessories, and for service after they buy.
            </p>
            <p>
              See our <Link href="/products?category=second-laptop">second-hand laptops</Link>,{' '}
              <Link href="/products?category=second-desktop">desktops</Link>, <Link href="/products?category=monitor">monitors</Link> and{' '}
              <Link href="/products?category=printer">printers</Link>, or <Link href="/contact">visit our shop</Link>.
            </p>
          </div>
          <Faq items={FAQ} />
        </div>
      </section>
    </>
  );
}
