import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import { Clock, Mail, MapPin, Phone, WhatsApp } from '@/components/Icons';
import { pageMeta } from '@/lib/seo';
import { SITE, waLink } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Contact & Shop Address',
  description: `Smart Computer: ${SITE.address}. Call or WhatsApp ${SITE.phone}. ${SITE.hours}.`,
  path: '/contact',
});

export default function ContactPage() {
  const cards = [
    { icon: Phone, title: 'Call Us', value: SITE.phone, href: `tel:${SITE.phoneRaw}` },
    { icon: WhatsApp, title: 'WhatsApp', value: 'Chat with us instantly', href: waLink('Hi Smart Computer!'), ext: true, wa: true },
    { icon: Mail, title: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
    { icon: MapPin, title: 'Visit Store', value: SITE.address },
    { icon: Clock, title: 'Working Hours', value: SITE.hours },
  ];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <span>Contact</span>
          </nav>
          <h1>Contact Us</h1>
          <p>Questions about a product, price or availability? We&apos;re happy to help.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <div>
            <img className="contact-photo" src="/images/shop-inside-800.webp" alt="Smart Computers store" />
            {cards.map(({ icon: Icon, title, value, href, ext, wa }) => {
              const inner = (
                <>
                  <span className={`ic ${wa ? 'ic-wa' : ''}`}><Icon size={22} /></span>
                  <span>
                    <small>{title}</small>
                    <b>{value}</b>
                  </span>
                </>
              );
              return href ? (
                <a key={title} href={href} className="info-card" {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})}>{inner}</a>
              ) : (
                <div key={title} className="info-card">{inner}</div>
              );
            })}
          </div>
          <ContactForm />
        </div>

        <div className="container">
          <div className="map">
            <iframe
              title="Store location"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`}
            />
          </div>
        </div>
      </section>
    </>
  );
}
