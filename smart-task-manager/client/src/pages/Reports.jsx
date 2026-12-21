import { useEffect, useState } from 'react';
import { Activity, CircleAlert } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { getErrorMessage } from '../services/api';

const colors = ['#d96851', '#e3b64c', '#568779'];
const dayKey = (value) => String(value).slice(0, 10);

export default function Reports() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState('week');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/tasks', { params: { sort: 'newest' } }), api.get('/dashboard/stats')])
      .then(([taskResponse, statsResponse]) => {
        setTasks(taskResponse.data.data.tasks);
        setStats(statsResponse.data.data.stats);
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
    const key = dayKey(date);
    return { label: date.toLocaleDateString(undefined, { weekday: 'short' }), completed: tasks.filter((task) => task.status === 'Completed' && dayKey(task.updatedAt) === key).length };
  });
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return { label: date.toLocaleDateString(undefined, { month: 'short' }), completed: tasks.filter((task) => {
      const updated = new Date(task.updatedAt);
      return task.status === 'Completed' && updated.getFullYear() === date.getFullYear() && updated.getMonth() === date.getMonth();
    }).length };
  });
  const statusData = stats ? [{ name: 'Completed', value: stats.completed }, { name: 'In progress', value: stats.inProgress }, { name: 'Pending', value: stats.pending }] : [];
  const activePeriod = period === 'week' ? daily : monthly;
  const completedInPeriod = activePeriod.reduce((sum, item) => sum + item.completed, 0);

  return (
    <div className="page-stack reports-page">
      <section className="welcome-row"><div><p className="eyebrow">PROGRESS, NOT PRESSURE</p><h1>Your reports<span className="heading-period">.</span></h1><p className="page-subtitle">A look at what you have moved forward.</p></div><div className="period-switch" role="group" aria-label="Report period"><button className={period === 'week' ? 'period-active' : ''} onClick={() => setPeriod('week')}>7 days</button><button className={period === 'month' ? 'period-active' : ''} onClick={() => setPeriod('month')}>6 months</button></div></section>
      {error && <div className="inline-error" role="alert">{error}</div>}
      {loading ? <div className="page-loading"><span className="loading-spinner" />Gathering your progress…</div> : stats && <>
        <section className="report-summary"><article className="report-highlight"><span className="report-icon"><Activity size={20} /></span><p className="eyebrow">COMPLETION RATE</p><strong>{stats.completionRate}<small>%</small></strong><span>of all tasks finished</span></article><article className="report-stat"><span>Completed in this view</span><strong>{completedInPeriod}</strong><small>{period === 'week' ? 'tasks in the last 7 days' : 'tasks over the last 6 months'}</small></article><article className="report-stat"><span>Still in motion</span><strong>{stats.pending + stats.inProgress}</strong><small>pending or in progress</small></article><article className="report-stat report-overdue"><span>Overdue</span><strong>{stats.overdue}</strong><small>tasks past their deadline</small></article></section>
        <section className="reports-grid"><article className="panel report-chart-panel"><div className="panel-heading"><div><p className="eyebrow">COMPLETION HISTORY</p><h2>{period === 'week' ? 'Daily task completion' : 'Monthly productivity'}</h2></div></div><div className="report-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={activePeriod} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9ebe5" /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#8b9086', fontSize: 11 }} dy={10} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8b9086', fontSize: 11 }} /><Tooltip cursor={{ fill: '#f5f6f1' }} contentStyle={{ borderRadius: 8, border: '1px solid #e6e8e1' }} /><Bar dataKey="completed" name="Completed tasks" fill="#568779" radius={[4, 4, 0, 0]} maxBarSize={38} /></BarChart></ResponsiveContainer></div></article><article className="panel report-chart-panel report-status-panel"><div className="panel-heading"><div><p className="eyebrow">TASK HEALTH</p><h2>Completed vs. open</h2></div></div><div className="status-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius="63%" outerRadius="86%" paddingAngle={3} stroke="none">{statusData.map((item, index) => <Cell key={item.name} fill={['#568779', '#e3b64c', '#d2d7cf'][index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-total"><strong>{stats.total}</strong><span>total</span></div></div><div className="status-legend">{statusData.map((item, index) => <span key={item.name}><i style={{ backgroundColor: ['#568779', '#e3b64c', '#d2d7cf'][index] }} />{item.name}<strong>{item.value}</strong></span>)}</div></article></section>
        <section className="report-priority panel"><div className="panel-heading"><div><p className="eyebrow">HOW YOU PRIORITIZE</p><h2>Priority distribution</h2></div></div><div className="priority-distribution">{['High', 'Medium', 'Low'].map((name, index) => { const count = tasks.filter((task) => task.priority === name).length; const width = stats.total ? Math.round((count / stats.total) * 100) : 0; return <div className="distribution-row" key={name}><span className={`priority-mark priority-${name.toLowerCase()}`}>{name}</span><div className="distribution-track"><i style={{ width: `${width}%`, background: colors[index] }} /></div><strong>{count}</strong><small>{width}%</small></div>; })}</div></section>
      </>}
      {!loading && !error && !tasks.length && <div className="empty-report"><span className="empty-icon"><Activity size={22} /></span><h2>Your report will take shape as you work.</h2><p>Create a few tasks to start seeing your productivity patterns.</p></div>}
      {error && !stats && <div className="page-error"><CircleAlert size={19} /><p>{error}</p></div>}
    </div>
  );
}