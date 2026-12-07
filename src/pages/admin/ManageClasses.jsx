import { useState } from 'react';
import ClassForm from '../../components/ClassForm';
import { DAY_NAMES, dayName, formatTime, sortClasses, typeLabel } from '../../utils';

export default function ManageClasses({ classes, onAddClass, onUpdateClass, onToggleCancel, onDeleteClass }) {
  // The class being edited, or null when the form is for adding.
  const [editing, setEditing] = useState(null);
  const [dayFilter, setDayFilter] = useState('all');
  const [message, setMessage] = useState('');

  const visible = sortClasses(
    classes.filter(c => dayFilter === 'all' || c.day === Number(dayFilter))
  );

  function handleSave(classData) {
    if (editing) {
      onUpdateClass(classData);
      setMessage(`Saved ${classData.name} on ${dayName(classData.day)}.`);
      setEditing(null);
    } else {
      onAddClass(classData);
      setMessage(`Added ${classData.name} on ${dayName(classData.day)}.`);
    }
  }

  function handleDelete(gymClass) {
    const ok = window.confirm(`Delete ${gymClass.name} on ${dayName(gymClass.day)}?`);
    if (!ok) return;
    onDeleteClass(gymClass.id);
    if (editing && editing.id === gymClass.id) setEditing(null);
    setMessage(`Deleted ${gymClass.name}.`);
  }

  return (
    <div>
      <div className="page-header">
        <h1>Manage Classes</h1>
        <p>Add, edit, cancel or delete classes on the weekly schedule.</p>
      </div>

      {message && <p role="status" className="success">{message}</p>}

      {/* A new key makes React start the form over with this class's values. */}
      <ClassForm
        key={editing ? editing.id : 'new'}
        editClass={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />

      <h2 className="section-title">All Classes</h2>
      <div className="filters">
        <div className="form-field">
          <label htmlFor="day-filter">Day</label>
          <select id="day-filter" value={dayFilter} onChange={e => setDayFilter(e.target.value)}>
            <option value="all">Every day</option>
            {DAY_NAMES.map((name, index) => (
              <option key={name} value={index + 1}>{name}</option>
            ))}
          </select>
        </div>
        <p className="muted">{visible.length} classes</p>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Time</th>
              <th>Class</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(c => (
              <tr key={c.id}>
                <td>{dayName(c.day)}</td>
                <td>{formatTime(c.time)}</td>
                <td>
                  <span className={c.cancelled ? 'cancelled' : ''}>{c.name}</span>
                  {c.note && <div className="muted">{c.note}</div>}
                </td>
                <td>{typeLabel(c.type)}</td>
                <td>
                  {c.cancelled
                    ? <span className="badge badge-red">Cancelled</span>
                    : <span className="badge badge-green">Scheduled</span>}
                </td>
                <td>
                  <div className="actions">
                    <button type="button" className="small secondary" onClick={() => setEditing(c)}>
                      Edit
                    </button>
                    <button type="button" className="small secondary" onClick={() => onToggleCancel(c.id)}>
                      {c.cancelled ? 'Restore' : 'Cancel'}
                    </button>
                    <button type="button" className="small danger" onClick={() => handleDelete(c)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
