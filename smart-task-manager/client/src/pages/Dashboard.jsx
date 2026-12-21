import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, CircleAlert, Clock3, ListTodo, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'react-toastify';
import TaskForm from '../components/TaskForm';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

const priorityColors = ['#d96851', '#e3b64c', '#568779'];
const shortDate = (date) => new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

function Metric({ label, value, note, icon: Icon, tone }) {
  return <article className={`metric-card metric-${tone}`}><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={17} /></span></div><strong className="metric-value">{value}</strong><span className="metric-note">{note}</span></article>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadStats() {
    setError('');
    try { const response = await api.get('/dashboard/stats'); setData(response.data.data); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
  }

  useEffect(() => { loadStats(); }, []);

  async function createTask(values) {
    setSaving(true);
    try { await api.post('/tasks', values); toast.success('Task added to your list.'); await loadStats(); }
    catch (requestError) { throw new Error(getErrorMessage(requestError)); }
    finally { setSaving(false); }
  }

  if (error && !data) return <div className="page-error"><CircleAlert size={20} /><p>{error}</p><button className="button button-secondary" onClick={loadStats}>Try again</button></div>;
  if (!data) return <div className="page-loading"><span className="loading-spinner" />Loading your workspace…</div>;

  const { stats, weekly, priorities, recentTasks, upcomingTasks } = data;
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="page-stack dashboard-page">
      <section className="welcome-row"><div><p className="eyebrow">YOUR DAY, IN PERSPECTIVE</p><h1>Good to see you, {firstName}<span className="heading-period">.</span></h1><p className="page-subtitle">A steady pace beats a perfect plan. Here is where things stand.</p></div><button className="button button-primary" onClick={() => setShowForm(true)}><Plus size={17} />Add a task</button></section>
      <section className="metrics-grid" aria-label="Task statistics">
        <Metric label="All tasks" value={stats.total} note="Across your workspace" icon={ListTodo} tone="ink" />
        <Metric label="In progress" value={stats.inProgress} note={`${stats.pending} waiting to start`} icon={Clock3} tone="gold" />
        <Metric label="Completed" value={stats.completed} note={`${stats.completionRate}% completion rate`} icon={CheckCircle2} tone="green" />
        <Metric label="Overdue" value={stats.overdue} note={stats.overdue ? 'Needs your attention' : 'You are all caught up'} icon={CircleAlert} tone="coral" />
      </section>
      <section className="dashboard-charts">
        <article className="panel completion-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR CONSISTENCY</p><h2>Completed this week</h2></div><span className="panel-symbol"><ArrowUpRight size={17} /></span></div><div className="chart-container"><ResponsiveContainer width="100%" height="100%"><AreaChart data={weekly} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}><defs><linearGradient id="weeklyFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5a8777" stopOpacity={0.25} /><stop offset="100%" stopColor="#5a8777" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9ebe5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8b9086', fontSize: 11 }} dy={10} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8b9086', fontSize: 11 }} /><Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e6e8e1', boxShadow: '0 4px 14px #25342a12' }} /><Area type="monotone" dataKey="completed" name="Completed" stroke="#487a68" strokeWidth={2.5} fill="url(#weeklyFill)" activeDot={{ r: 5, fill: '#487a68' }} /></AreaChart></ResponsiveContainer></div></article>
        <article className="panel priority-panel"><div className="panel-heading"><div><p className="eyebrow">WORK MIX</p><h2>Priority split</h2></div></div><div className="priority-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={priorities} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="88%" paddingAngle={4} stroke="none">{priorities.map((entry, index) => <Cell key={entry.name} fill={priorityColors[index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-total"><strong>{stats.total}</strong><span>tasks</span></div></div><div className="priority-legend">{priorities.map((item, index) => <span key={item.name}><i style={{ backgroundColor: priorityColors[index] }} />{item.name}<strong>{item.value}</strong></span>)}</div></article>
      </section>
      <section className="dashboard-lists">
        <article className="panel list-panel"><div className="panel-heading"><div><p className="eyebrow">RECENT ACTIVITY</p><h2>Recently touched</h2></div><Link className="panel-link" to="/tasks">All tasks<ArrowRight size={15} /></Link></div>{recentTasks.length ? <div className="mini-task-list">{recentTasks.map((task) => <Link className="mini-task" to="/tasks" key={task._id}><span className={`mini-status status-${task.status.toLowerCase().replace(' ', '-')}`} /><span className="mini-task-name"><strong>{task.title}</strong><small>{task.category}</small></span><span className="mini-task-date">{shortDate(task.dueDate)}</span></Link>)}</div> : <div className="empty-inline"><p>Your task list is a blank page.</p><button className="text-button" onClick={() => setShowForm(true)}>Add your first task<ArrowRight size={14} /></button></div>}</article>
        <article className="panel list-panel"><div className="panel-heading"><div><p className="eyebrow">COMING UP</p><h2>Next deadlines</h2></div><Link className="panel-link" to="/calendar">Calendar<ArrowRight size={15} /></Link></div>{upcomingTasks.length ? <div className="deadline-list">{upcomingTasks.map((task) => <div className="deadline-row" key={task._id}><div className="deadline-date"><strong>{new Date(task.dueDate).getDate()}</strong><span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short' })}</span></div><div className="deadline-title"><strong>{task.title}</strong><span>{task.category} · {task.priority} priority</span></div><span className="deadline-arrow"><ArrowRight size={15} /></span></div>)}</div> : <div className="empty-inline"><p>Nothing due ahead. Nice.</p><Link className="text-button" to="/tasks">Browse tasks<ArrowRight size={14} /></Link></div>}</article>
      </section>
      {showForm && <TaskForm onClose={() => setShowForm(false)} onSubmit={createTask} saving={saving} />}
    </div>
  );
}