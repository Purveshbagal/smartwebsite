import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, cookieOptions, createToken, verifyCredentials } from '@/lib/auth';
import { ADMIN_PATH } from '@/lib/site';

// Relative redirect, so it stays on whatever address the visitor used (localhost, Wi-Fi IP or domain).
const goTo = (path) => new NextResponse(null, { status: 303, headers: { Location: path } });

export async function POST(req) {
  // Plain form post = the page's JavaScript was not running (slow or old phone browser).
  const isJson = (req.headers.get('content-type') || '').includes('application/json');
  const fail = (error, status, code) => (isJson ? NextResponse.json({ error }, { status }) : goTo(`${ADMIN_PATH}/login?error=${code}`));

  let body;
  try {
    body = isJson ? await req.json() : Object.fromEntries(await req.formData());
  } catch {
    return fail('Invalid request', 400, 'missing');
  }
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  if (!username || !password) return fail('Enter username and password', 400, 'missing');

  if (!verifyCredentials(username, password)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return fail('Wrong username or password', 401, 'wrong');
  }

  const res = isJson ? NextResponse.json({ ok: true }) : goTo(ADMIN_PATH);
  res.cookies.set(ADMIN_COOKIE, createToken(username), cookieOptions(req.nextUrl.protocol === 'https:'));
  return res;
}
