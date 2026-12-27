import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/auth';
import { goTo, readForm } from '@/lib/formPost';
import { setOrderStatus } from '@/lib/orders';
import { ADMIN_PATH } from '@/lib/site';

export async function POST(req, { params }) {
  if (!(await getAdmin())) return goTo(`${ADMIN_PATH}/login`);
  const { id } = await params;
  const { body } = await readForm(req);
  if (!['new', 'completed'].includes(body.status)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  if (!(await setOrderStatus(Number(id), body.status))) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  return goTo(`${ADMIN_PATH}/orders/${Number(id)}`);
}
