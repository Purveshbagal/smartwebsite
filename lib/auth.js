import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_PATH } from './site';

export const ADMIN_COOKIE = 'sc_admin';
const MAX_AGE = 7 * 24 * 60 * 60; // 7 days

// No built-in fallback values: this code is public, so defaults would let anyone log in.
function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing — set it in .env.local (see .env.example)`);
  return value;
}
const secret = () => required('SESSION_SECRET');
const sign = (data) => crypto.createHmac('sha256', secret()).update(data).digest('base64url');

// Admin username / password come from .env.local.
const digest = (s) => crypto.createHash('sha256').update(String(s)).digest();

export function verifyCredentials(username, password) {
  const userOk = crypto.timingSafeEqual(digest(username), digest(required('ADMIN_USERNAME')));
  const passOk = crypto.timingSafeEqual(digest(password), digest(required('ADMIN_PASSWORD')));
  return userOk && passOk;
}

export function createToken(username) {
  const payload = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function readToken(token) {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export const cookieOptions = (secure) => ({
  httpOnly: true,
  sameSite: 'lax',
  secure,
  path: '/',
  maxAge: MAX_AGE,
});

export async function getAdmin() {
  const store = await cookies();
  return readToken(store.get(ADMIN_COOKIE)?.value);
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect(`${ADMIN_PATH}/login`);
  return admin;
}
