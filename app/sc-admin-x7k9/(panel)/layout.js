import AdminSidebar from '@/components/admin/AdminSidebar';
import { requireAdmin } from '@/lib/auth';
import { safe, unreadCount } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  await requireAdmin();
  const { data: unread } = await safe(() => unreadCount(), 0);

  return (
    <div className="admin-wrap">
      <AdminSidebar unread={unread} />
      <div className="admin-main">{children}</div>
    </div>
  );
}
