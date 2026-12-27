import { NextResponse } from 'next/server';
import { addMessage } from '@/lib/products';

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 30);
  const email = clean(body.email, 160);
  const subject = clean(body.subject, 200);
  const message = clean(body.message, 3000);

  if (!name || !phone || !message) {
    return NextResponse.json({ error: 'Please fill name, phone and message.' }, { status: 400 });
  }
  try {
    await addMessage({ name, phone, email: email || null, subject: subject || null, message });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Could not send right now. Please call or WhatsApp us.' }, { status: 500 });
  }
}
