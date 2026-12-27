'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { CATEGORIES } from '@/lib/categories';
import { SITE } from '@/lib/site';
import { CategoryIcon, ChevronDown, LogoMark, Mail, Menu, Phone, X, Clock } from './Icons';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products', dropdown: true },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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

          <nav
            className={`nav ${open ? 'open' : ''}`}
            onClick={(e) => e.target.closest('a') && setOpen(false)}
          >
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
                <Link key={l.href} href={l.href} className={`nav-link ${isActive(l.href) ? 'active' : ''}`}>
                  {l.label}
                </Link>
              )
            )}
          </nav>

          <div className="nav-actions">
            <a href={`tel:${SITE.phoneRaw}`} className="btn btn-primary btn-sm nav-cta">
              <Phone size={16} /> Call Now
            </a>
            <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
