export const CATEGORIES = [
  {
    slug: 'second-laptop',
    name: 'Second Hand Laptops',
    short: 'Second Laptop',
    type: 'computer',
    icon: 'laptop',
    desc: 'Quality-checked refurbished laptops at the best price.',
  },
  {
    slug: 'second-desktop',
    name: 'Desktops',
    short: 'Desktop',
    type: 'computer',
    icon: 'desktop',
    desc: 'Reliable office & home desktops, fully tested.',
  },
  {
    slug: 'monitor',
    name: 'Monitors',
    short: 'Monitor',
    type: 'accessory',
    icon: 'monitor',
    desc: 'Monitors for home, office and shop computers.',
  },
  {
    slug: 'new-laptop',
    name: 'New Laptops',
    short: 'New Laptop',
    type: 'computer',
    icon: 'new',
    desc: 'Brand-new laptops with full company warranty.',
  },
  {
    slug: 'accessories',
    name: 'Computer Accessories',
    short: 'Accessories',
    type: 'accessory',
    icon: 'accessory',
    desc: 'Keyboards, mouse, chargers, RAM, SSD and more.',
  },
  {
    slug: 'printer',
    name: 'Printers',
    short: 'Printer',
    type: 'accessory',
    icon: 'printer',
    desc: 'Printers for home, office and shop use.',
  },
  {
    slug: 'printer-ink',
    name: 'Printer Ink',
    short: 'Printer Ink',
    type: 'accessory',
    icon: 'ink',
    desc: 'Ink bottles, cartridges and toners.',
  },
];

export const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug);

// Specification fields. computer: true = only for laptop / desktop categories,
// plus any category listed in `also`.
export const SPEC_FIELDS = [
  { key: 'brand', label: 'Brand', ph: 'HP / Dell / Lenovo', icon: 'tag' },
  { key: 'model', label: 'Model', ph: 'EliteBook 840 G5', icon: 'tag' },
  { key: 'processor', label: 'Processor', ph: 'Intel Core i5 8th Gen', computer: true, icon: 'cpu' },
  { key: 'ram', label: 'RAM', ph: '8 GB DDR4', computer: true, icon: 'ram' },
  { key: 'storage', label: 'Storage', ph: '256 GB SSD', computer: true, icon: 'storage' },
  { key: 'resolution', label: 'Display / Resolution', ph: '14" Full HD (1920×1080)', computer: true, also: ['monitor'], icon: 'display' },
  { key: 'graphics', label: 'Graphics', ph: 'Intel UHD 620', computer: true, icon: 'display' },
  { key: 'os', label: 'Operating System', ph: 'Windows 11 Pro', computer: true, icon: 'display' },
  { key: 'condition_grade', label: 'Condition', ph: 'Excellent (A Grade)', icon: 'shield' },
  { key: 'warranty', label: 'Warranty', ph: '6 Months', icon: 'shield' },
];

export const fieldsFor = (categorySlug) => {
  const isComputer = getCategory(categorySlug)?.type === 'computer';
  return SPEC_FIELDS.filter((f) => isComputer || !f.computer || f.also?.includes(categorySlug));
};
