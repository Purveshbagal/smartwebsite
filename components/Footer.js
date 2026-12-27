import Link from 'next/link';
import { CATEGORIES } from '@/lib/categories';
import { LANDING_PAGES } from '@/lib/landingPages';
import { SITE, waLink } from '@/lib/site';
import { Clock, LogoMark, Mail, MapPin, Phone, WhatsApp } from './Icons';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link href="/" className="logo logo-light">
            <LogoMark />
            <span>
              <b>Smart</b> Computer
            </span>
          </Link>
          <p className="footer-about">
            Your trusted computer shop in Shevgaon, Ahilyanagar for second-hand &amp; new laptops, desktops and accessories — tested,
            honest pricing and real after-sales support.
          </p>
          <a href={waLink('Hi Smart Computer, I have an enquiry.')} target="_blank" rel="noreferrer" className="btn btn-whatsapp btn-sm">
            <WhatsApp size={16} /> Chat on WhatsApp
          </a>
        </div>

        <div>
          <h4>Quick Links</h4>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/products">All Products</Link></li>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/contact">Contact Us</Link></li>
            {LANDING_PAGES.map((p) => (
              <li key={p.slug}><Link href={`/${p.slug}`}>{p.link}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Categories</h4>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Get in Touch</h4>
          <ul className="f-contact">
            <li><MapPin size={18} /> <span>{SITE.address}</span></li>
            <li><Phone size={18} /> <a href={`tel:${SITE.phoneRaw}`}>{SITE.phone}</a></li>
            <li><Mail size={18} /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><Clock size={18} /> <span>{SITE.hours}</span></li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
        <span>Quality Tested · Best Price · Trusted Service</span>
      </div>
    </footer>
  );
}
