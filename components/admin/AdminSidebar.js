'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef } from 'react';
import { ADMIN_PATH } from '@/lib/site';
import { Cart, ExternalLink, Grid, Inbox, LogOut, LogoMark, Menu, Plus, X } from '../Icons';

export default function AdminSidebar({ unread = 0, newOrders = 0 }) {
  const pathname = usePathname();
  const router = useRouter();
  const toggle = useRef(null);
  const close = () => {
    if (toggle.current) toggle.current.checked = false;
  };
  const links = [
    { href: ADMIN_PATH, label: 'Products', icon: Grid, exact: true },
    { href: `${ADMIN_PATH}/products/new`, label: 'Add Product', icon: Plus },
    { href: `${ADMIN_PATH}/orders`, label: 'Orders', icon: Cart, badge: newOrders },
    { href: `${ADMIN_PATH}/messages`, label: 'Messages', icon: Inbox, badge: unread },
  ];

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace(`${ADMIN_PATH}/login`);
    router.refresh();
  }

  return (
    <>
      {/* Mobile: a checkbox opens the sidebar, so the menu works even before JavaScript loads. */}
      <input key={pathname} ref={toggle} type="checkbox" id="admin-menu" className="admin-menu-toggle" aria-label="Open menu" />
      <div className="admin-bar">
        <label htmlFor="admin-menu" className="admin-burger">
          <Menu size={22} />
          {unread + newOrders > 0 && <span className="nav-badge">{unread + newOrders}</span>}
        </label>
        <Link href={ADMIN_PATH} className="logo logo-light">
          <LogoMark />
          <span><b>Smart</b> Admin</span>
        </Link>
      </div>
      <label htmlFor="admin-menu" className="admin-backdrop" aria-hidden="true" />
      <aside className="admin-side">
        <Link href={ADMIN_PATH} className="logo logo-light">
          <LogoMark />
          <span><b>Smart</b> Admin</span>
        </Link>
        <label htmlFor="admin-menu" className="admin-close" aria-label="Close menu"><X size={20} /></label>
        <nav className="admin-nav" onClick={close}>
          {links.map(({ href, label, icon: Icon, exact, badge }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={active ? 'active' : ''}>
                <Icon /> {label}
                {badge > 0 && <span className="nav-badge">{badge}</span>}
              </Link>
            );
          })}
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink /> View Website
          </a>
        </nav>
        <button className="admin-logout" onClick={logout}>
          <LogOut size={18} /> Logout
        </button>
      </aside>
    </>
  );
}
