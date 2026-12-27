import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/auth';
import { deleteMessage } from '@/lib/products';

export async function DELETE(_req, { params }) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  const { id } = await params;
  try {
    await deleteMessage(Number(id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Could not delete message' }, { status: 500 });
  }
}
