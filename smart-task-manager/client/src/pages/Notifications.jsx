import { useEffect, useState } from 'react';
import { Bell, CalendarDays, CheckCheck, CircleAlert, Clock3, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';

const icons = { overdue: CircleAlert, today: CalendarDays, upcoming: Clock3, completed: Sparkles };

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try { const { data } = await api.get('/notifications'); setNotifications(data.data.notifications); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function markRead(item) {
    if (item.isRead) return;
    try {
      const { data } = await api.patch(`/notifications/${item._id}/read`);
      setNotifications((current) => current.map((notice) => notice._id === item._id ? data.data.notification : notice));
    } catch (requestError) { setError(getErrorMessage(requestError)); }
  }

  const unread = notifications.filter((item) => !item.isRead).length;
  return (
    <div className="page-stack notifications-page">
      <section className="welcome-row"><div><p className="eyebrow">A HEADS-UP, WHEN IT HELPS</p><h1>Notifications<span className="heading-period">.</span></h1><p className="page-subtitle">{unread ? `${unread} unread update${unread === 1 ? '' : 's'} from your tasks.` : 'You are all caught up.'}</p></div><button className="button button-secondary" onClick={load}><CheckCheck size={16} />Refresh updates</button></section>
      {error && <div className="inline-error" role="alert">{error}</div>}
      <section className="notification-list panel">{loading ? <div className="page-loading"><span className="loading-spinner" />Checking your deadlines…</div> : notifications.length ? notifications.map((item) => {
        const Icon = icons[item.type] || Bell;
        return <article className={`notification-item ${item.isRead ? 'notification-read' : ''}`} key={item._id} onClick={() => markRead(item)}><span className={`notification-icon notification-${item.type}`}><Icon size={18} /></span><div className="notification-copy"><div className="notification-message"><strong>{item.message}</strong>{!item.isRead && <span className="unread-dot" />}</div><span className="notification-time">{new Date(item.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>{item.taskId && <Link className="notification-task-link" to={`/tasks/${item.taskId._id}`} onClick={(event) => event.stopPropagation()}>Open task <span>→</span></Link>}</div><button className="notification-read-action" onClick={(event) => { event.stopPropagation(); markRead(item); }} disabled={item.isRead}>{item.isRead ? 'Read' : 'Mark read'}</button></article>;
      }) : <div className="empty-state empty-notifications"><span className="empty-icon"><Bell size={22} /></span><h2>Nothing needs your attention.</h2><p>Deadline reminders will show up here when they are relevant.</p><Link className="button button-secondary" to="/tasks">Go to tasks</Link></div>}</section>
    </div>
  );
}