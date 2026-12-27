import Link from 'next/link';
import { notFound } from 'next/navigation';
import Faq from '@/components/Faq';
import { ArrowRight, Check, MapPin, Phone, WhatsApp } from '@/components/Icons';
import ProductCard from '@/components/ProductCard';
import { LANDING_PAGES, getLandingPage } from '@/lib/landingPages';
import { listProducts, safe } from '@/lib/products';
import { pageMeta } from '@/lib/seo';
import { SITE, waLink } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const page = getLandingPage((await params).landing);
  if (!page) return { title: 'Page not found' };
  return pageMeta({ title: { absolute: `${page.title} | ${SITE.name}` }, description: page.description, path: `/${page.slug}` });
}

export default async function LandingPage({ params }) {
  const page = getLandingPage((await params).landing);
  if (!page) notFound();
  const { data: all } = await safe(() => listProducts(), []);
  const products = all.filter((p) => p.in_stock && (!page.categories || page.categories.includes(p.category))).slice(0, 8);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <span>{page.link}</span>
          </nav>
          <h1>{page.h1}</h1>
          <p>{page.intro}</p>
          <div className="landing-ctas">
            <a href={`tel:${SITE.phoneRaw}`} className="btn btn-primary"><Phone size={16} /> {SITE.phone}</a>
            <a href={waLink('Hi Smart Computer, I have an enquiry.')} target="_blank" rel="noreferrer" className="btn btn-whatsapp"><WhatsApp size={16} /> WhatsApp</a>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`} target="_blank" rel="noreferrer" className="btn btn-ghost-light"><MapPin size={16} /> Directions</a>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container landing-text">
          {page.sections.map((s) => (
            <div className="prose" key={s.h2}>
              <h2>{s.h2}</h2>
              <p>{s.p}</p>
              <ul className="checklist">
                {s.list.map((x) => <li key={x}><Check size={16} /> {x}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {products.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="head-row">
              <div className="section-head left"><h2>{page.productsTitle}</h2></div>
              <Link href="/products" className="btn btn-outline">View All <ArrowRight size={15} /></Link>
            </div>
            <div className="product-grid">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </div>
        </section>
      )}

      <section className="section section-tight">
        <div className="container landing-text">
          <div className="prose">
            <h2>Visit Smart Computer</h2>
            <p>{SITE.address}<br />{SITE.hours}</p>
            <p>
              {LANDING_PAGES.filter((x) => x !== page).map((x) => (
                <Link key={x.slug} href={`/${x.slug}`} className="landing-link">{x.link}</Link>
              ))}
              <Link href="/contact" className="landing-link">Contact &amp; Map</Link>
            </p>
          </div>
          <Faq items={page.faq} />
        </div>
      </section>
    </>
  );
}
