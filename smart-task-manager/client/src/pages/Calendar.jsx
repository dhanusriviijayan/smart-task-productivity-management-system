import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, CircleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';

const keyOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const taskDate = (value) => String(value).slice(0, 10);
const parseDateKey = (key) => new Date(`${key}T12:00:00`);

export default function Calendar() {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(keyOf(new Date()));
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/tasks', { params: { sort: 'deadline' } })
      .then(({ data }) => setTasks(data.data.tasks))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(month.getFullYear(), month.getMonth(), 1 - offset);
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart); date.setDate(gridStart.getDate() + index);
    const dateKey = keyOf(date);
    return { date, dateKey, currentMonth: date.getMonth() === month.getMonth(), tasks: tasks.filter((task) => taskDate(task.dueDate) === dateKey) };
  });
  const selectedTasks = tasks.filter((task) => taskDate(task.dueDate) === selected);
  const today = keyOf(new Date());
  const selectedDate = parseDateKey(selected);

  function moveMonth(amount) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  return (
    <div className="page-stack calendar-page">
      <section className="welcome-row"><div><p className="eyebrow">MAKE TIME VISIBLE</p><h1>Calendar<span className="heading-period">.</span></h1><p className="page-subtitle">Your deadlines, arranged into a little more perspective.</p></div><Link className="button button-secondary" to="/tasks">View task list<ArrowRight size={16} /></Link></section>
      <section className="calendar-layout panel">
        <div className="calendar-main"><div className="calendar-toolbar"><button className="icon-button" onClick={() => moveMonth(-1)} aria-label="Previous month"><ArrowLeft size={17} /></button><h2>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2><button className="icon-button" onClick={() => moveMonth(1)} aria-label="Next month"><ArrowRight size={17} /></button><button className="today-button" onClick={() => { const now = new Date(); setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSelected(keyOf(now)); }}>Today</button></div>
          {error ? <div className="page-error"><CircleAlert size={18} /><p>{error}</p></div> : <><div className="calendar-grid calendar-weekdays">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <span key={day}>{day}</span>)}</div><div className="calendar-grid calendar-days">{days.map(({ date, dateKey, currentMonth, tasks: dayTasks }) => <button type="button" className={`calendar-day ${currentMonth ? '' : 'day-muted'} ${dateKey === today ? 'day-today' : ''} ${dateKey === selected ? 'day-selected' : ''}`} key={dateKey} onClick={() => setSelected(dateKey)}><span className="day-number">{date.getDate()}</span><span className="day-markers">{dayTasks.slice(0, 3).map((task) => <i className={`calendar-marker marker-${task.status.toLowerCase().replace(' ', '-')}`} key={task._id} title={`${task.title} · ${task.status}`} />)}{dayTasks.length > 3 && <small>+{dayTasks.length - 3}</small>}</span></button>)}</div></>}
          <div className="calendar-legend"><span><i className="calendar-marker marker-pending" />Pending</span><span><i className="calendar-marker marker-in-progress" />In progress</span><span><i className="calendar-marker marker-completed" />Completed</span></div>
        </div>
        <aside className="selected-day-panel"><p className="eyebrow">SELECTED DAY</p><h3>{selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h3>{selected === today && <span className="today-chip">Today</span>}{loading ? <div className="panel-loading"><span className="loading-spinner" /></div> : selectedTasks.length ? <div className="selected-task-list">{selectedTasks.map((task) => <Link className="selected-task" to={`/tasks/${task._id}`} key={task._id}><span className={`selected-task-dot marker-${task.status.toLowerCase().replace(' ', '-')}`} /><strong>{task.title}</strong><small>{task.status} · {task.priority} priority</small>{task.status !== 'Completed' && taskDate(task.dueDate) < today && <span className="overdue-chip">Overdue</span>}</Link>)}</div> : <div className="calendar-empty"><CalendarDays size={23} /><p>No tasks due on this day.</p><Link className="text-button" to="/tasks?new=1">Add a task<ArrowRight size={14} /></Link></div>}</aside>
      </section>
    </div>
  );
}