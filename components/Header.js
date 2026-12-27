'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { CATEGORIES } from '@/lib/categories';
import { SITE } from '@/lib/site';
import { CategoryIcon, ChevronDown, LogoMark, Mail, Menu, Phone, User, X, Clock } from './Icons';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products', dropdown: true },
  { href: '/orders', label: 'My Orders' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
];

export default function Header({ customerName }) {
  const pathname = usePathname();
  const toggle = useRef(null);
  const close = (e) => {
    if (e.target.closest('a') && toggle.current) toggle.current.checked = false;
  };
  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-left">
            <a href={`tel:${SITE.phoneRaw}`}>
              <Phone /> {SITE.phone}
            </a>
            <a href={`mailto:${SITE.email}`} className="hide-sm">
              <Mail /> {SITE.email}
            </a>
          </div>
          <span className="topbar-right hide-sm">
            <Clock /> {SITE.hours}
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav-inner">
          <Link href="/" className="logo" aria-label={SITE.name}>
            <LogoMark />
            <span>
              <b>Smart</b> Computer
            </span>
          </Link>

          {/* Mobile: a checkbox opens the sidebar, so the menu works even without JavaScript. */}
          <input key={pathname} ref={toggle} type="checkbox" id="site-menu" className="site-menu-toggle" aria-label="Open menu" />
          <label htmlFor="site-menu" className="nav-backdrop" aria-hidden="true" />
          <nav className="nav" onClick={close}>
            <div className="nav-head">
              <span className="logo"><LogoMark /><span><b>Smart</b> Computer</span></span>
              <label htmlFor="site-menu" className="nav-close" aria-label="Close menu"><X /></label>
            </div>
            {LINKS.map((l) =>
              l.dropdown ? (
                <div className="nav-item" key={l.href}>
                  <Link href={l.href} className={`nav-link ${isActive(l.href) ? 'active' : ''}`}>
                    {l.label} <ChevronDown size={16} />
                  </Link>
                  <div className="dropdown">
                    {CATEGORIES.map((c) => (
                      <Link key={c.slug} href={`/products?category=${c.slug}`}>
                        <span className="ic">
                          <CategoryIcon name={c.icon} />
                        </span>
                        <span>
                          {c.name}
                          <small>{c.desc}</small>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link key={l.href} href={l.href} prefetch={l.href === '/orders' ? false : undefined} className={`nav-link ${isActive(l.href) ? 'active' : ''}`}>
                  {l.label}
                </Link>
              )
            )}
          </nav>

          <div className="nav-actions">
            <Link href={customerName ? '/orders' : '/login'} prefetch={false} className="btn btn-outline btn-sm nav-login">
              <User size={16} /> <span>{customerName || 'Login'}</span>
            </Link>
            <a href={`tel:${SITE.phoneRaw}`} className="btn btn-primary btn-sm nav-cta">
              <Phone size={16} /> Call Now
            </a>
            <label htmlFor="site-menu" className="nav-toggle" aria-label="Menu"><Menu /></label>
          </div>
        </div>
      </header>
    </>
  );
}
