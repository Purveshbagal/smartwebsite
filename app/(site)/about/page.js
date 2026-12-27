import Link from 'next/link';
import { ArrowRight, Award, Check, CheckCircle, Rupee, Shield, Users, Wrench } from '@/components/Icons';
import OwnerCard from '@/components/OwnerCard';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'About Us',
  description: 'About Smart Computer, a computer and laptop shop in Shevgaon, Ahilyanagar (Ahmednagar), run by Javed Bagwan. 25+ years of experience and 10,000+ happy customers.',
  path: '/about',
});

const VALUES = [
  { icon: CheckCircle, title: 'Honesty First', text: 'We clearly tell you the exact condition, specs and history of every machine. No surprises.' },
  { icon: Award, title: 'Quality Assured', text: 'Every refurbished product passes a strict 40+ point inspection before it reaches our shelf.' },
  { icon: Rupee, title: 'Value for Money', text: 'Best possible configuration for your budget — whether student, office or business.' },
  { icon: Wrench, title: 'Lifetime Support', text: 'Software, upgrades, repairs — our relationship continues long after the purchase.' },
];

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <span>About Us</span>
          </nav>
          <h1>About Smart Computer</h1>
          <p>Making quality computing affordable for everyone.</p>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="prose">
            <span className="kicker">Our Story</span>
            <h2>Your trusted local computer partner</h2>
            <p>
              Smart Computer started with a simple idea — everyone deserves a reliable computer without paying a
              fortune. Today we help students, professionals, offices and businesses find the right laptop or desktop
              at the right price.
            </p>
            <p>
              We specialise in quality-checked second-hand laptops and desktops from top brands like HP, Dell, Lenovo,
              Apple and Acer, along with brand-new laptops and a complete range of computer accessories.
            </p>
            <ul className="checklist">
              <li><Check size={18} /> Top brands — HP, Dell, Lenovo, Apple, Acer, Asus</li>
              <li><Check size={18} /> Every product tested &amp; cleaned before sale</li>
              <li><Check size={18} /> Warranty &amp; genuine after-sales service</li>
              <li><Check size={18} /> On-site service available</li>
              <li><Check size={18} /> Upgrades — RAM, SSD, battery &amp; more</li>
            </ul>
            <Link href="/products" className="btn btn-primary">
              Browse Products <ArrowRight size={16} />
            </Link>
          </div>

          <div className="about-photos">
            <img
              className="main"
              src="/images/shop-front-1600.webp"
              srcSet="/images/shop-front-800.webp 800w, /images/shop-front-1600.webp 1600w"
              sizes="(max-width: 900px) 100vw, 560px"
              alt="Smart Computers store — sales & service"
            />
            <img className="inset" src="/images/laptops-560.webp" alt="Quality-checked laptops" loading="lazy" />
          </div>
        </div>

        <div className="container">
          <div className="stat-grid about-stats">
            <div className="stat stat-dark"><strong>10,000+</strong><span>Happy Customers</span></div>
            <div className="stat"><strong>25+</strong><span>Years of Experience</span></div>
            <div className="stat"><strong>40+</strong><span>Point Quality Check</span></div>
            <div className="stat stat-blue"><strong>100%</strong><span>Tested Products</span></div>
          </div>
        </div>
      </section>

      <OwnerCard className="owner-section" />

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <span className="kicker">What we stand for</span>
            <h2>Our Values</h2>
          </div>
          <div className="feature-grid">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="feature">
                <span className="ic"><Icon size={24} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2><Users size={28} /> Visit our store today</h2>
              <p>See the products in person, test them and get expert advice — free.</p>
            </div>
            <div className="cta-actions">
              <Link href="/contact" className="btn btn-white btn-lg">Contact Us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
