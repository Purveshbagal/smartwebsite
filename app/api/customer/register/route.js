import { NextResponse } from 'next/server';
import { registerCustomer, safeNext, setCustomerCookie } from '@/lib/customers';
import { goTo, readForm } from '@/lib/formPost';

export async function POST(req) {
  const { isJson, body } = await readForm(req);
  const next = safeNext(body.next);
  const fail = (error, status) =>
    isJson
      ? NextResponse.json({ error }, { status })
      : goTo(`/register?next=${encodeURIComponent(next)}&error=${encodeURIComponent(error)}`);
  try {
    const { id, error } = await registerCustomer(body);
    if (error) return fail(error, 400);
    const res = isJson ? NextResponse.json({ ok: true, next }) : goTo(next);
    setCustomerCookie(res, req, id);
    return res;
  } catch (e) {
    console.error(e);
    return fail('Something went wrong. Please try again.', 500);
  }
}
