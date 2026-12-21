import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, CircleAlert, Clock3, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import TaskForm from '../components/TaskForm';
import api, { getErrorMessage } from '../services/api';

const displayDate = (value) => new Date(`${String(value).slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function load() {
    setError('');
    try { const { data } = await api.get(`/tasks/${id}`); setTask(data.data.task); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
  }

  useEffect(() => { load(); }, [id]);

  async function updateTask(values) {
    setBusy(true);
    try { const { data } = await api.put(`/tasks/${id}`, values); setTask(data.data.task); setShowForm(false); toast.success('Task updated.'); }
    catch (requestError) { throw new Error(getErrorMessage(requestError)); }
    finally { setBusy(false); }
  }

  async function deleteTask() {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    try { await api.delete(`/tasks/${id}`); toast.success('Task deleted.'); navigate('/tasks'); }
    catch (requestError) { toast.error(getErrorMessage(requestError)); }
  }

  async function toggleComplete() {
    try { const status = task.status === 'Completed' ? 'Pending' : 'Completed'; const { data } = await api.put(`/tasks/${id}`, { status }); setTask(data.data.task); }
    catch (requestError) { toast.error(getErrorMessage(requestError)); }
  }

  if (!task && !error) return <div className="page-loading"><span className="loading-spinner" />Loading task…</div>;
  if (error) return <div className="page-error"><CircleAlert size={20} /><p>{error}</p><Link className="button button-secondary" to="/tasks">Back to tasks</Link></div>;
  const overdue = task.status !== 'Completed' && new Date(`${String(task.dueDate).slice(0, 10)}T23:59:59`) < new Date();

  return (
    <div className="page-stack detail-page">
      <Link to="/tasks" className="back-link"><ArrowLeft size={16} />All tasks</Link>
      <article className="task-detail panel"><div className="detail-topline"><span className={`priority-mark priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span><span className={`detail-status detail-status-${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span></div><h1>{task.title}<span className="heading-period">.</span></h1><p className="detail-description">{task.description || 'No description added.'}</p><div className="detail-meta-grid"><div><span className="detail-meta-icon"><CalendarDays size={17} /></span><div><small>Start date</small><strong>{displayDate(task.startDate)}</strong></div></div><div><span className={`detail-meta-icon ${overdue ? 'detail-overdue-icon' : ''}`}><Clock3 size={17} /></span><div><small>Due date {overdue && <em>· overdue</em>}</small><strong>{displayDate(task.dueDate)}</strong></div></div><div><span className="detail-meta-icon"><span className="category-dot" /></span><div><small>Category</small><strong>{task.category}</strong></div></div><div><span className="detail-meta-icon"><CalendarDays size={17} /></span><div><small>Created</small><strong>{displayDate(task.createdAt)}</strong></div></div></div><div className="detail-actions"><button className={`button ${task.status === 'Completed' ? 'button-secondary' : 'button-primary'}`} onClick={toggleComplete}>{task.status === 'Completed' ? 'Reopen task' : 'Mark complete'}</button><button className="button button-secondary" onClick={() => setShowForm(true)}><Pencil size={15} />Edit task</button><button className="button button-danger" onClick={deleteTask}><Trash2 size={15} />Delete</button></div></article>
      {showForm && <TaskForm task={task} onClose={() => setShowForm(false)} onSubmit={updateTask} saving={busy} />}
    </div>
  );
}