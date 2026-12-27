import { fieldsFor, getCategory } from './categories';

const TEXT = {
  'second-laptop': { kind: 'second-hand laptop', use: 'It is a great choice for students, office work and everyday home use.' },
  'second-desktop': { kind: 'desktop', use: 'It is a great choice for office work, billing, studies and everyday home use.' },
  monitor: { kind: 'monitor', use: 'It is a great choice for office work, billing, studies and everyday home use.' },
  'new-laptop': { kind: 'brand-new laptop', use: 'It is a great choice for students, professionals and everyday home use.' },
  accessories: { kind: 'computer accessory', use: 'It is a useful addition to your home or office computer setup.' },
  printer: { kind: 'printer', use: 'It is a great choice for home, office and shop printing.' },
  'printer-ink': { kind: 'printer ink', noArticle: true, use: 'It is a good choice for your regular home, office and shop printing.' },
};

const join = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
const has = (text, part) => text.toLowerCase().includes(part.toLowerCase());
const isNone = (v) => /^(no|none|nil|na|n\/a|not? .*|without .*|-+|0)$/i.test(v);

/**
 * Writes the product description as one readable paragraph from the details in the admin form.
 * Specs come only from filled fields: empty ones are left out, nothing is guessed.
 * Price is not included, because it would be wrong after a later price change.
 */
export function autoDescription(category, values) {
  const v = {};
  for (const key of ['name', ...fieldsFor(category).map((f) => f.key)]) {
    const text = String(values[key] ?? '').trim().replace(/\s+/g, ' ').replace(/[.,;]+$/, '');
    v[key] = isNone(text) ? '' : text;
  }
  if (!Object.values(v).some(Boolean)) return '';

  const isComputer = getCategory(category)?.type === 'computer';
  const { kind, use, noArticle } = TEXT[category] || { kind: 'product', use: '' };
  const title = v.name || [v.brand, v.model].filter(Boolean).join(' ');
  const out = [];

  let first = `${title || `This ${kind}`} is ${noArticle ? '' : 'a '}very good ${title ? kind : 'product'}`;
  if (noArticle && !title) first = `This ${kind} is a very good product`;
  if (v.brand && !has(title, v.brand)) first += ` from ${v.brand}`;
  if (v.model && !has(title, v.model)) first += ` (model ${v.model})`;
  out.push(`${first}.`);

  const ram = v.ram && (has(v.ram, 'ram') ? v.ram.replace(/\bram\b/i, 'RAM') : `${v.ram} RAM`);
  const storage = v.storage && (/ssd|hdd|nvme|emmc|disk|drive|storage/i.test(v.storage) ? v.storage.replace(/\bnvme\b/i, 'NVMe') : `${v.storage} storage`);
  if (v.processor) {
    const memory = join([ram, storage].filter(Boolean));
    const processor = has(v.processor, 'processor') ? v.processor : `${v.processor} processor`;
    out.push(`It is powered by the ${processor}${memory ? ` with ${memory}` : ''}, so your daily work runs smoothly.`);
  } else if (ram || storage) {
    out.push(`It comes with ${join([ram, storage].filter(Boolean))} for smooth daily work.`);
  }
  if (/ssd|nvme/i.test(v.storage || '')) out.push('The fast SSD helps it start quickly and open programs without a long wait.');

  const screen = v.resolution && (/display|screen/i.test(v.resolution) ? v.resolution : `${v.resolution} display`);
  const graphics = v.graphics && (has(v.graphics, 'graphics') ? v.graphics : `${v.graphics} graphics`);
  if (screen) out.push(`The ${screen}${graphics ? ` with ${graphics}` : ''} is comfortable for work, study and watching videos.`);
  else if (graphics) out.push(`It has ${graphics}.`);
  if (v.os) out.push(`It runs on ${v.os}.`);

  if (v.condition_grade) out.push(`Condition is ${v.condition_grade.replace(/\s*\bcondition\b/i, '')}.`);
  if (category.startsWith('second-')) out.push('It is tested and quality-checked before sale.');
  if (v.warranty) out.push(`You also get ${has(v.warranty, 'warranty') ? v.warranty : `${v.warranty} warranty`} for peace of mind.`);
  if (use) out.push(use);
  out.push(isComputer ? 'Visit our shop to see and test it yourself, or call or WhatsApp us today.' : 'Visit our shop, or call or WhatsApp us today.');
  return out.join(' ');
}
