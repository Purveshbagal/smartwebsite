import { CATEGORIES } from '@/lib/categories';
import { LANDING_PAGES } from '@/lib/landingPages';
import { listProducts, safe } from '@/lib/products';
import { abs, categoryPath } from '@/lib/seo';
import { imageUrl } from '@/lib/site';

export const dynamic = 'force-dynamic'; // new products appear by themselves

export default async function sitemap() {
  const { data: products } = await safe(() => listProducts({ sort: 'newest' }), []);
  const latest = (list) => list.map((p) => p.updated_at).filter(Boolean).sort().at(-1);
  const page = (path, list = []) => ({ url: abs(path), ...(latest(list) && { lastModified: latest(list) }) });

  return [
    page('/', products),
    page('/products', products),
    ...CATEGORIES.map((c) => [c, products.filter((p) => p.category === c.slug)])
      .filter(([, list]) => list.length)
      .map(([c, list]) => page(categoryPath(c.slug), list)),
    ...LANDING_PAGES.map((p) => page(`/${p.slug}`)),
    page('/about'),
    page('/contact'),
    ...products.map((p) => ({ ...page(`/products/${p.slug}`, [p]), ...(p.main_image && { images: [abs(imageUrl(p.main_image))] }) })),
  ];
}
