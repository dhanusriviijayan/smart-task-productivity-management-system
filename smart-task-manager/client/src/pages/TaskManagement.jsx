import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, ListFilter, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { toast } from 'react-toastify';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import api, { getErrorMessage } from '../services/api';

const emptyFilters = { search: '', status: '', priority: '', category: '', dueDate: '', sort: 'newest' };

export default function TaskManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(emptyFilters);
  const [tasks, setTasks] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadTasks(nextFilters = filters) {
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(nextFilters).filter(([, value]) => value));
      const { data } = await api.get('/tasks', { params });
      setTasks(data.data.tasks);
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => loadTasks(), filters.search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setShowForm(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  function changeFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function saveTask(values) {
    setBusy(true);
    try {
      if (editing) await api.put(`/tasks/${editing._id}`, values);
      else await api.post('/tasks', values);
      toast.success(editing ? 'Task updated.' : 'Task created.');
      setShowForm(false); setEditing(null); await loadTasks();
    } catch (requestError) { throw new Error(getErrorMessage(requestError)); }
    finally { setBusy(false); }
  }

  async function changeStatus(task, status) {
    try {
      const { data } = await api.put(`/tasks/${task._id}`, { status });
      setTasks((current) => current.map((item) => item._id === task._id ? data.data.task : item));
      toast.success(status === 'Completed' ? 'Task completed.' : 'Task status updated.');
    } catch (requestError) { toast.error(getErrorMessage(requestError)); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((current) => current.filter((item) => item._id !== task._id));
      toast.success('Task deleted.');
    } catch (requestError) { toast.error(getErrorMessage(requestError)); }
  }

  function editTask(task) { setEditing(task); setShowForm(true); }
  function closeForm() { setShowForm(false); setEditing(null); }
  function resetFilters() { setFilters(emptyFilters); }
  const activeFilters = Object.entries(filters).some(([key, value]) => key !== 'sort' && value);

  return (
    <div className="page-stack tasks-page">
      <section className="welcome-row"><div><p className="eyebrow">A PLACE FOR ALL THE MOVING PARTS</p><h1>My tasks<span className="heading-period">.</span></h1><p className="page-subtitle">Capture it, prioritize it, and give it a finish line.</p></div><button className="button button-primary" onClick={() => setShowForm(true)}><Plus size={17} />Create task</button></section>
      <section className="task-toolbar"><label className="search-box"><Search size={17} /><input type="search" name="search" value={filters.search} onChange={changeFilter} placeholder="Search tasks by title" /></label><span className="filter-divider" /><span className="filter-caption"><SlidersHorizontal size={15} />Filter</span><select name="status" value={filters.status} onChange={changeFilter} aria-label="Filter by status"><option value="">All statuses</option><option>Pending</option><option>In Progress</option><option>Completed</option></select><select name="priority" value={filters.priority} onChange={changeFilter} aria-label="Filter by priority"><option value="">All priorities</option><option>High</option><option>Medium</option><option>Low</option></select><select name="category" value={filters.category} onChange={changeFilter} aria-label="Filter by category"><option value="">All categories</option>{['Education', 'Personal', 'Work', 'Projects', 'Health', 'Other'].map((category) => <option key={category}>{category}</option>)}</select><select name="dueDate" value={filters.dueDate} onChange={changeFilter} aria-label="Filter by due date"><option value="">Any due date</option><option value="today">Due today</option><option value="overdue">Overdue</option></select><select name="sort" value={filters.sort} onChange={changeFilter} aria-label="Sort tasks"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="deadline">Nearest deadline</option></select></section>
      <div className="tasks-count-row"><span>{loading ? 'Loading tasks…' : `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}</span>{activeFilters && <button className="text-button" onClick={resetFilters}><ListFilter size={14} />Clear filters</button>}</div>
      {error ? <div className="page-error"><AlertCircle size={20} /><p>{error}</p><button className="button button-secondary" onClick={() => loadTasks()}>Try again</button></div> : loading ? <div className="page-loading"><span className="loading-spinner" />Loading tasks…</div> : tasks.length ? <div className="task-list">{tasks.map((task) => <TaskCard key={task._id} task={task} onEdit={editTask} onDelete={deleteTask} onStatusChange={changeStatus} />)}</div> : <section className="empty-state"><span className="empty-icon"><ListFilter size={23} /></span><h2>{activeFilters ? 'No tasks match those filters.' : 'A fresh page.'}</h2><p>{activeFilters ? 'Try another search or clear the filters.' : 'Add your first task and get it out of your head.'}</p>{activeFilters ? <button className="button button-secondary" onClick={resetFilters}>Clear filters</button> : <button className="button button-primary" onClick={() => setShowForm(true)}><Plus size={16} />Create a task</button>}</section>}
      {showForm && <TaskForm task={editing} onClose={closeForm} onSubmit={saveTask} saving={busy} />}
    </div>
  );
}