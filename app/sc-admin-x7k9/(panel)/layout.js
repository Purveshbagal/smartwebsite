import AdminSidebar from '@/components/admin/AdminSidebar';
import { requireAdmin } from '@/lib/auth';
import { newOrderCount } from '@/lib/orders';
import { safe, unreadCount } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  await requireAdmin();
  const { data: unread } = await safe(() => unreadCount(), 0);

  const { data: newOrders } = await safe(() => newOrderCount(), 0);

  return (
    <div className="admin-wrap">
      <AdminSidebar unread={unread} newOrders={newOrders} />
      <div className="admin-main">{children}</div>
    </div>
  );
}
