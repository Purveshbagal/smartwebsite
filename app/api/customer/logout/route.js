import { CUSTOMER_COOKIE } from '@/lib/customers';
import { goTo } from '@/lib/formPost';

export async function POST() {
  const res = goTo('/');
  res.cookies.set(CUSTOMER_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
