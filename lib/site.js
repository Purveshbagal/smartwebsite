// ===== Shop details — edit these to your real details =====
export const SITE = {
  name: 'Smart Computer',
  owner: 'Javed Bagwan',
  tagline: 'Laptops, Desktops & Computer Accessories',
  phone: '+91 99223 40054',
  phoneRaw: '+919922340054',
  whatsapp: '919922340054', // country code + number, no "+" or spaces
  email: 'info@smartcomputersshop.com',
  address: 'Meri Road, Near Mansi Hospital, Shevgaon, Ahilyanagar, Maharashtra',
  hours: 'Mon – Sun: 9:30 AM – 8:00 PM',
  mapQuery: 'Mansi Hospital, Shevgaon, Maharashtra',
};

// Hidden admin panel URL. Change the folder name in /app too if you change this.
export const ADMIN_PATH = '/sc-admin-x7k9';

export function waLink(text) {
  return `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function formatPrice(v) {
  const n = Number(v);
  if (v === null || v === undefined || v === '' || !n) return null;
  return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export function imageUrl(name) {
  return name ? `/uploads/${name}` : null;
}
