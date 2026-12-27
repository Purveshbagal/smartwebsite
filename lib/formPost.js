import { NextResponse } from 'next/server';

// Relative redirect, so it stays on whatever address the visitor used (localhost, Wi-Fi IP or domain).
export const goTo = (path) => new NextResponse(null, { status: 303, headers: { Location: path } });

// Reads a form sent by JavaScript (JSON) or by the plain browser form when JavaScript is not running.
export async function readForm(req) {
  const isJson = (req.headers.get('content-type') || '').includes('application/json');
  try {
    const body = isJson ? await req.json() : Object.fromEntries(await req.formData());
    return { isJson, body: body && typeof body === 'object' ? body : {} };
  } catch {
    return { isJson, body: {} };
  }
}
