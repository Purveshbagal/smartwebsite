import { CATEGORIES } from './categories';
import { SITE, imageUrl } from './site';

// Main address of the live website. Used for Google, the sitemap and link previews.
export const SITE_URL = 'https://www.smartcomputersshop.com';
export const abs = (path) => new URL(path, SITE_URL).href;

const SHOP_ID = abs('/#shop');
const SHARE_IMAGE = { url: '/images/share.jpg', width: 1200, height: 630, alt: 'Smart Computer, Shevgaon' };

export const HOME_TITLE = 'Smart Computer Shevgaon | Computer & Laptop Shop in Ahilyanagar';
export const HOME_DESCRIPTION =
  'Computer shop in Shevgaon, Ahilyanagar (Ahmednagar). Buy second-hand and new laptops, desktops, monitors, printers and accessories. On-site service. Open every day, 9:30 AM to 8 PM.';

export const KEYWORDS = [
  'smart computer', 'smart computers', 'smart computer shevgaon', 'smart computers shevgaon', 'computer shop', 'laptop shop',
  'computer shevgaon', 'computer shop shevgaon', 'laptop shop shevgaon', 'best computer shop shevgaon',
  'computer shop ahilyanagar', 'computer shop ahmednagar', 'computer shop ahemednagar', 'second hand laptop ahilyanagar',
];

// Title, description, main link and share preview for one page.
export function pageMeta({ title, description, path, image, index = true }) {
  const images = [image ? { url: image } : SHARE_IMAGE];
  const shareTitle = title.absolute || title;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: shareTitle, description, url: path, siteName: SITE.name, locale: 'en_IN', type: 'website', images },
    twitter: { card: 'summary_large_image', title: shareTitle, description, images },
    ...(!index && { robots: { index: false, follow: true } }),
  };
}

export const categoryPath = (slug) => `/products?category=${slug}`;

// ---------- Structured data: tells Google exactly what the shop and products are ----------
export const shopData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ComputerStore',
      '@id': SHOP_ID,
      name: SITE.name,
      alternateName: ['Smart Computers', 'Smart Computer Shevgaon', 'Smart Computers Shevgaon'],
      description: HOME_DESCRIPTION,
      url: abs('/'),
      logo: abs('/images/logo-512.png'),
      image: [abs('/images/shop-front-1600.webp'), abs('/images/shop-inside-1600.webp')],
      telephone: SITE.phoneRaw,
      email: SITE.email,
      founder: { '@type': 'Person', name: SITE.owner },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Meri Road, Near Mansi Hospital',
        addressLocality: 'Shevgaon',
        addressRegion: 'Maharashtra',
        addressCountry: 'IN',
      },
      areaServed: ['Shevgaon', 'Ahilyanagar', 'Ahmednagar', 'Maharashtra'],
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '09:30',
        closes: '20:00',
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Computers and accessories',
        itemListElement: CATEGORIES.map((c) => ({ '@type': 'OfferCatalog', name: c.name, url: abs(categoryPath(c.slug)) })),
      },
    },
    { '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: SITE.name, alternateName: ['Smart Computers', 'Smart Computer Shevgaon'], publisher: { '@id': SHOP_ID } },
  ],
};

const CONDITION = { 'second-laptop': 'RefurbishedCondition', 'new-laptop': 'NewCondition' };

export function productData(p, category, photos = []) {
  const url = abs(`/products/${p.slug}`);
  const images = [p.main_image, ...photos].filter(Boolean).map((x) => abs(imageUrl(x)));
  const crumbs = [['Home', '/'], ['Products', '/products'], ...(category ? [[category.name, categoryPath(category.slug)]] : []), [p.name, `/products/${p.slug}`]];
  const graph = [
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })) },
  ];
  // Google accepts a product only with a price.
  if (Number(p.price) > 0) {
    graph.push({
      '@type': 'Product',
      name: p.name,
      url,
      sku: String(p.id),
      ...(images.length && { image: images }),
      ...(p.description && { description: p.description }),
      ...(p.brand && { brand: { '@type': 'Brand', name: p.brand } }),
      ...(p.model && { model: p.model }),
      ...(category && { category: category.name }),
      offers: {
        '@type': 'Offer',
        url,
        price: Number(p.price),
        priceCurrency: 'INR',
        availability: `https://schema.org/${p.in_stock ? 'InStock' : 'OutOfStock'}`,
        ...(CONDITION[p.category] && { itemCondition: `https://schema.org/${CONDITION[p.category]}` }),
        seller: { '@id': SHOP_ID },
      },
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
