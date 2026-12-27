import Link from 'next/link';
import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import { LogoMark } from '@/components/Icons';
import { getCustomer, safeNext } from '@/lib/customers';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'New Register', robots: { index: false } };

export default async function RegisterPage({ searchParams }) {
  const { next: wanted, error } = await searchParams;
  const next = safeNext(wanted);
  if (await getCustomer()) redirect(next);

  return (
    <section className="section account-page">
      <div className="account-card">
        <div className="login-head">
          <LogoMark />
          <h1>New Register</h1>
          <p>Create your account to buy online</p>
        </div>
        <AuthForm mode="register" next={next} initialError={typeof error === 'string' ? error.slice(0, 120) : ''} />
        <p className="account-or">Already have an account?</p>
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn btn-outline btn-lg btn-block">Login</Link>
      </div>
    </section>
  );
}
