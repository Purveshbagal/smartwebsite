'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SITE, waLink } from '@/lib/site';
import { Grid, Mail, Phone, WhatsApp } from './Icons';

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}

// App-style bottom navigation, shown only on phones.
export default function MobileBar() {
  const pathname = usePathname();
  const active = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href)) ? 'active' : '';

  return (
    <nav className="mobile-bar" aria-label="Quick actions">
      <Link href="/" className={active('/')}>
        <HomeIcon /> Home
      </Link>
      <Link href="/products" className={active('/products')}>
        <Grid /> Products
      </Link>
      <a href={`tel:${SITE.phoneRaw}`} className="mb-call">
        <span><Phone /></span> Call
      </a>
      <a href={waLink('Hi Smart Computer, I have an enquiry.')} target="_blank" rel="noreferrer" className="mb-wa">
        <WhatsApp /> WhatsApp
      </a>
      <Link href="/contact" className={active('/contact')}>
        <Mail /> Contact
      </Link>
    </nav>
  );
}
