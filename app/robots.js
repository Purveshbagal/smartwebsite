import { abs } from '@/lib/seo';

// The admin panel is not named here on purpose: this file is public. Admin pages carry their own "noindex".
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/checkout/'] },
    sitemap: abs('/sitemap.xml'),
  };
}
