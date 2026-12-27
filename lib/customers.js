import crypto from 'crypto';
import { promisify } from 'util';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { nextId, readDb, updateDb } from './store';

export const CUSTOMER_COOKIE = 'sc_customer';
const MAX_AGE = 30 * 24 * 60 * 60; // 30 days
const scrypt = promisify(crypto.scrypt);

// The "customer:" prefix keeps these signatures different from admin ones, so a customer login can never open the admin panel.
function sign(data) {
  if (!process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is missing — set it in .env.local (see .env.example)');
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(`customer:${data}`).digest('base64url');
}

// ---------- Passwords (only a salted hash is saved) ----------
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${(await scrypt(password, salt, 64)).toString('hex')}`;
}

async function checkPassword(password, saved) {
  const [salt, hash] = saved.split(':');
  return crypto.timingSafeEqual(await scrypt(password, salt, 64), Buffer.from(hash, 'hex'));
}

// ---------- Login session ----------
export function setCustomerCookie(res, req, id) {
  const payload = Buffer.from(JSON.stringify({ c: id, exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  const https = req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';
  res.cookies.set(CUSTOMER_COOKIE, `${payload}.${sign(payload)}`, { httpOnly: true, sameSite: 'lax', secure: https, path: '/', maxAge: MAX_AGE });
}

export async function getCustomer() {
  const [payload, sig] = ((await cookies()).get(CUSTOMER_COOKIE)?.value || '').split('.');
  if (!payload || !sig) return null;
  const given = Buffer.from(sig);
  const expected = Buffer.from(sign(payload));
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  const { c, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
  if (exp < Date.now()) return null;
  return (await readDb()).customers.find((x) => x.id === c) || null;
}

export async function requireCustomer(next) {
  const customer = await getCustomer();
  if (!customer) redirect(`/login?next=${encodeURIComponent(next)}`);
  return customer;
}

// Only our own pages are allowed after login, so a link cannot send people to another website.
export const safeNext = (v) => (/^\/(orders|checkout\/\d+)$/.test(v || '') ? v : '/orders');

// ---------- Register / login ----------
export const cleanPhone = (v) => {
  const digits = String(v || '').replace(/\D/g, '').replace(/^(?:0|91)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
};
const cleanUsername = (v) => String(v || '').trim().toLowerCase();

export async function registerCustomer(body) {
  const name = String(body.name || '').trim().slice(0, 100);
  const username = cleanUsername(body.username);
  const phone = cleanPhone(body.phone);
  const password = String(body.password || '');
  if (!name) return { error: 'Please enter your name.' };
  if (!phone) return { error: 'Please enter a valid 10-digit mobile number.' };
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) return { error: 'Username: 3 to 30 letters or numbers, without spaces.' };
  if (password.length < 6 || password.length > 100) return { error: 'Password must be at least 6 characters.' };

  const password_hash = await hashPassword(password);
  return updateDb((db) => {
    if (db.customers.some((c) => c.username === username)) return { error: 'This username is already taken. Please choose another.' };
    const id = nextId(db, 'customers');
    db.customers.push({ id, name, username, phone, password_hash, created_at: new Date().toISOString() });
    return { id };
  });
}

// Stops password guessing: 10 wrong tries for a username = wait 15 minutes.
const fails = (globalThis.__scLoginFails ??= new Map());
const WAIT = 15 * 60 * 1000;

export async function loginCustomer(body) {
  const username = cleanUsername(body.username).slice(0, 60);
  const password = String(body.password || '').slice(0, 100);
  if (!username || !password) return { error: 'Enter username and password' };

  for (const [key, f] of fails) if (f.until < Date.now()) fails.delete(key);
  const tries = fails.get(username)?.count || 0;
  if (tries >= 10) return { error: 'Too many wrong tries. Please wait 15 minutes.' };
  fails.set(username, { count: tries + 1, until: Date.now() + WAIT });

  const customer = (await readDb()).customers.find((c) => c.username === username);
  if (!customer || !(await checkPassword(password, customer.password_hash))) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: 'Wrong username or password' };
  }
  fails.delete(username);
  return { id: customer.id };
}
