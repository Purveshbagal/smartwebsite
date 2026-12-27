import { SPEC_FIELDS, getCategory } from './categories';
import { nextId, readDb, updateDb } from './store';

export function slugify(s) {
  return (
    String(s)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 150) || 'product'
  );
}

const byNewest = (a, b) => b.id - a.id;
const priceOf = (p) => (p.price ? Number(p.price) : null);

// ---------- Products: read ----------
export async function listProducts({ category, q, sort, limit, excludeId, highlighted } = {}) {
  const db = await readDb();
  let list = db.products;
  if (highlighted) list = list.filter((p) => p.featured);
  if (category) list = list.filter((p) => p.category === category);
  if (excludeId) list = list.filter((p) => p.id !== Number(excludeId));
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter((p) =>
      [p.name, p.brand, p.model, p.processor, p.ram, p.storage].some((v) => v && v.toLowerCase().includes(needle))
    );
  }
  list = [...list];
  if (sort === 'newest') list.sort(byNewest);
  else if (sort === 'price-asc') list.sort((a, b) => (priceOf(a) ?? Infinity) - (priceOf(b) ?? Infinity));
  else if (sort === 'price-desc') list.sort((a, b) => (priceOf(b) ?? -1) - (priceOf(a) ?? -1));
  else list.sort((a, b) => b.featured - a.featured || byNewest(a, b));
  return limit ? list.slice(0, Number(limit)) : list;
}

export async function getProductBySlug(slug) {
  const db = await readDb();
  return db.products.find((p) => p.slug === slug) || null;
}

export async function getProductById(id) {
  const db = await readDb();
  return db.products.find((p) => p.id === Number(id)) || null;
}

export async function getProductImages(productId) {
  const db = await readDb();
  return db.images
    .filter((i) => i.product_id === Number(productId))
    .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export async function categoryCounts() {
  const db = await readDb();
  const out = {};
  db.products.forEach((p) => (out[p.category] = (out[p.category] || 0) + 1));
  return out;
}

// ---------- Products: write ----------
export function createProduct(data, mainImage, galleryImages) {
  return updateDb((db) => {
    const id = nextId(db, 'products');
    const now = new Date().toISOString();
    db.products.push({ id, ...data, slug: `${slugify(data.name)}-${id}`, main_image: mainImage, created_at: now, updated_at: now });
    galleryImages.forEach((image, i) => db.images.push({ id: nextId(db, 'images'), product_id: id, image, sort_order: i }));
    return id;
  });
}

// Returns the image files that are no longer used, so the caller can delete them.
export function updateProduct(id, data, { mainImage, removeIds = [], galleryImages = [] }) {
  return updateDb((db) => {
    const p = db.products.find((x) => x.id === id);
    if (!p) return null;
    const unused = [];
    if (mainImage) {
      unused.push(p.main_image);
      p.main_image = mainImage;
    }
    Object.assign(p, data, { slug: `${slugify(data.name)}-${id}`, updated_at: new Date().toISOString() });

    db.images = db.images.filter((img) => {
      const drop = img.product_id === id && removeIds.includes(img.id);
      if (drop) unused.push(img.image);
      return !drop;
    });
    let order = Math.max(-1, ...db.images.filter((i) => i.product_id === id).map((i) => i.sort_order)) + 1;
    galleryImages.forEach((image) => db.images.push({ id: nextId(db, 'images'), product_id: id, image, sort_order: order++ }));
    return unused.filter(Boolean);
  });
}

/**
 * Swaps the main photo only if it is still `expectedOld` (the admin may have changed it meanwhile).
 * Returns the replaced file name, or null if nothing was changed.
 */
export function replaceMainImage(id, newImage, expectedOld) {
  return updateDb((db) => {
    const p = db.products.find((x) => x.id === id);
    if (!p || p.main_image !== expectedOld) return null;
    p.main_image = newImage;
    p.updated_at = new Date().toISOString();
    return expectedOld;
  });
}

export function deleteProduct(id) {
  return updateDb((db) => {
    const p = db.products.find((x) => x.id === id);
    if (!p) return null;
    const files = [p.main_image, ...db.images.filter((i) => i.product_id === id).map((i) => i.image)];
    db.products = db.products.filter((x) => x.id !== id);
    db.images = db.images.filter((i) => i.product_id !== id);
    return files.filter(Boolean);
  });
}

// ---------- Messages ----------
export function addMessage(msg) {
  return updateDb((db) => {
    db.messages.push({ id: nextId(db, 'messages'), ...msg, is_read: 0, created_at: new Date().toISOString() });
  });
}

export async function listMessages() {
  const db = await readDb();
  return [...db.messages].sort(byNewest);
}

export async function unreadCount() {
  const db = await readDb();
  return db.messages.filter((m) => !m.is_read).length;
}

export function markMessagesRead() {
  return updateDb((db) => db.messages.forEach((m) => (m.is_read = 1)));
}

export function deleteMessage(id) {
  return updateDb((db) => {
    db.messages = db.messages.filter((m) => m.id !== id);
  });
}

// Runs a data call and never throws — so pages still render if the data file has a problem.
export async function safe(fn, fallback) {
  try {
    return { data: await fn(), error: null };
  } catch (e) {
    console.warn('[data]', e.code || e.message);
    return { data: fallback, error: e.code || e.message || 'DATA_ERROR' };
  }
}

// Reads product fields from admin form data.
export function readProductForm(fd) {
  const str = (k) => {
    const v = fd.get(k);
    return typeof v === 'string' && v.trim() ? v.trim() : null;
  };
  const num = (k) => {
    const v = str(k);
    if (!v) return null;
    const n = Number(v.replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const category = str('category');
  const isComputer = getCategory(category)?.type === 'computer';
  const data = {
    name: str('name'),
    category,
    price: num('price'),
    mrp: num('mrp'),
    description: str('description'),
    in_stock: fd.get('in_stock') === '1' ? 1 : 0,
    featured: fd.get('featured') === '1' ? 1 : 0,
  };
  for (const f of SPEC_FIELDS) data[f.key] = f.computer && !isComputer ? null : str(f.key);
  return data;
}
