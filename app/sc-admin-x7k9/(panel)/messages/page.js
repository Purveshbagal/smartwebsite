import DeleteProductButton from '@/components/admin/DeleteProductButton';
import { Mail, Phone } from '@/components/Icons';
import { listMessages, markMessagesRead, safe } from '@/lib/products';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Messages' };

export default async function MessagesPage() {
  const { data: messages, error } = await safe(() => listMessages(), []);
  if (!error && messages.some((m) => !m.is_read)) {
    await safe(() => markMessagesRead(), null);
  }

  return (
    <>
      <div className="admin-top">
        <div>
          <h1>Messages</h1>
          <p className="muted">Enquiries sent from the Contact page.</p>
        </div>
      </div>
      {error && <div className="notice">Database error: {error}</div>}
      {!messages.length && !error && <div className="empty">No messages yet.</div>}
      <div className="msg-list">
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.is_read ? '' : 'unread'}`}>
            <div className="msg-head">
              <div>
                <b>{m.name}</b>
                {!m.is_read && <span className="badge">New</span>}
                {m.subject && <div className="msg-subject">{m.subject}</div>}
              </div>
              <div className="msg-meta">
                <span>{new Date(m.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                <DeleteProductButton id={m.id} name={`message from ${m.name}`} url={`/api/admin/messages/${m.id}`} />
              </div>
            </div>
            <p>{m.message}</p>
            <div className="msg-contact">
              {m.phone && <a href={`tel:${m.phone}`}><Phone size={15} /> {m.phone}</a>}
              {m.email && <a href={`mailto:${m.email}`}><Mail size={15} /> {m.email}</a>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
