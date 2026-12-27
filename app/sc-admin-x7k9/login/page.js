import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/LoginForm';
import { LogoMark } from '@/components/Icons';
import { getAdmin } from '@/lib/auth';
import { ADMIN_PATH } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin Login' };

const ERRORS = { wrong: 'Wrong username or password', missing: 'Enter username and password' };

export default async function LoginPage({ searchParams }) {
  if (await getAdmin()) redirect(ADMIN_PATH);
  const { error } = await searchParams;
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-head">
          <LogoMark />
          <h1>Smart Computer</h1>
          <p>Admin Panel — sign in to manage products</p>
        </div>
        <LoginForm initialError={ERRORS[error] || ''} />
      </div>
    </div>
  );
}
