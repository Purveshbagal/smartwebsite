import Link from 'next/link';
import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import { LogoMark } from '@/components/Icons';
import { getCustomer, safeNext } from '@/lib/customers';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Login', robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const { next: wanted, error } = await searchParams;
  const next = safeNext(wanted);
  if (await getCustomer()) redirect(next);

  return (
    <section className="section account-page">
      <div className="account-card">
        <div className="login-head">
          <LogoMark />
          <h1>Login</h1>
          <p>Login to buy products and see your orders</p>
        </div>
        <AuthForm mode="login" next={next} initialError={typeof error === 'string' ? error.slice(0, 120) : ''} />
        <p className="account-or">New customer?</p>
        <Link href={`/register?next=${encodeURIComponent(next)}`} className="btn btn-outline btn-lg btn-block">New Register</Link>
      </div>
    </section>
  );
}
