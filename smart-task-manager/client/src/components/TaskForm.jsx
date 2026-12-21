import { useState } from 'react';
import { X } from 'lucide-react';

const categories = ['Education', 'Personal', 'Work', 'Projects', 'Health', 'Other'];
const priorities = ['High', 'Medium', 'Low'];
const statuses = ['Pending', 'In Progress', 'Completed'];
const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : '';

export default function TaskForm({ task, onClose, onSubmit, saving }) {
  const [values, setValues] = useState({
    title: task?.title || '',
    description: task?.description || '',
    category: task?.category || 'Personal',
    priority: task?.priority || 'Medium',
    status: task?.status || 'Pending',
    startDate: dateValue(task?.startDate) || dateValue(new Date()),
    dueDate: dateValue(task?.dueDate),
  });
  const [error, setError] = useState('');

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!values.title.trim() || !values.dueDate) return setError('Add a title and due date to continue.');
    if (values.startDate && values.startDate > values.dueDate) return setError('Start date must be on or before the due date.');
    try {
      await onSubmit({ ...values, title: values.title.trim() });
      onClose();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div><p className="eyebrow">TASK DETAILS</p><h2 id="task-modal-title">{task ? 'Edit task' : 'Create a task'}</h2></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        <form className="task-form" onSubmit={submit}>
          <label className="field field-wide">Task title<input name="title" value={values.title} onChange={update} placeholder="What needs to get done?" maxLength={120} autoFocus /></label>
          <label className="field field-wide">Description <span className="optional">Optional</span><textarea name="description" value={values.description} onChange={update} placeholder="Add a few useful details" rows={3} maxLength={2000} /></label>
          <label className="field">Category<select name="category" value={values.category} onChange={update}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="field">Priority<select name="priority" value={values.priority} onChange={update}>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
          <label className="field">Start date<input name="startDate" type="date" value={values.startDate} onChange={update} /></label>
          <label className="field">Due date<input name="dueDate" type="date" value={values.dueDate} onChange={update} required /></label>
          {task && <label className="field field-wide">Status<select name="status" value={values.status} onChange={update}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>}
          {error && <p className="form-error field-wide" role="alert">{error}</p>}
          <div className="form-actions field-wide"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button></div>
        </form>
      </section>
    </div>
  );
}