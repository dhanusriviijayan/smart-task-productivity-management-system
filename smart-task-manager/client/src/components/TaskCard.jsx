import { CalendarDays, Check, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const dateText = (value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export default function TaskCard({ task, onEdit, onDelete, onStatusChange, compact = false }) {
  const overdue = task.status !== 'Completed' && new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
  return (
    <article className={`task-card ${compact ? 'task-card-compact' : ''} ${task.status === 'Completed' ? 'task-card-done' : ''}`}>
      <button className={`task-check ${task.status === 'Completed' ? 'is-checked' : ''}`} onClick={() => onStatusChange(task, task.status === 'Completed' ? 'Pending' : 'Completed')} aria-label={task.status === 'Completed' ? 'Mark task as pending' : 'Mark task complete'}>
        {task.status === 'Completed' && <Check size={14} strokeWidth={2.6} />}
      </button>
      <div className="task-main">
        <div className="task-title-line"><h3><Link to={`/tasks/${task._id}`}>{task.title}</Link></h3><span className={`priority-mark priority-${task.priority.toLowerCase()}`}>{task.priority}</span></div>
        {!compact && task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta"><span className="category-label">{task.category}</span><span className={`due-label ${overdue ? 'due-overdue' : ''}`}><CalendarDays size={13} />{overdue ? 'Overdue · ' : 'Due '}{dateText(task.dueDate)}</span></div>
      </div>
      <div className="task-actions">
        {!compact && <select className="status-select" value={task.status} onChange={(event) => onStatusChange(task, event.target.value)} aria-label={`Status for ${task.title}`}><option>Pending</option><option>In Progress</option><option>Completed</option></select>}
        <button className="icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}><Pencil size={15} /></button>
        <button className="icon-button icon-danger" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}><Trash2 size={15} /></button>
      </div>
    </article>
  );
}