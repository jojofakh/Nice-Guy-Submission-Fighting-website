import { useState } from 'react';
import { CLASS_TYPES, DAY_NAMES } from '../utils';

const emptyClass = { name: '', day: 1, time: '17:00', type: 'jiu-jitsu', note: '' };

// Used for both adding and editing. When editClass is given, the inputs start
// with that class's values. The parent gives this form a new "key" each time
// it switches classes, so React starts the form over with fresh state.
export default function ClassForm({ editClass, onSave, onCancel }) {
  const [form, setForm] = useState(editClass || emptyClass);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    // The day comes from a <select> as text, so turn it back into a number.
    setForm(prev => ({ ...prev, [name]: name === 'day' ? Number(value) : value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Enter a class name.');
      return;
    }
    if (!form.time) {
      setError('Choose a start time.');
      return;
    }
    onSave({ ...form, name: form.name.trim(), note: form.note.trim() });
    setError('');
    if (!editClass) setForm(emptyClass); // Clear the form after adding.
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>{editClass ? 'Edit Class' : 'Add a Class'}</h2>
      {error && <p role="alert" className="field-error">{error}</p>}

      <div className="form-field">
        <label htmlFor="class-name">Class name</label>
        <input id="class-name" name="name" value={form.name} onChange={handleChange} placeholder="Jiu Jitsu" />
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="class-day">Day</label>
          <select id="class-day" name="day" value={form.day} onChange={handleChange}>
            {DAY_NAMES.map((name, index) => (
              <option key={name} value={index + 1}>{name}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="class-time">Start time</label>
          <input id="class-time" name="time" type="time" value={form.time} onChange={handleChange} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="class-type">Type</label>
          <select id="class-type" name="type" value={form.type} onChange={handleChange}>
            {CLASS_TYPES.map(item => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="class-note">Note (optional)</label>
          <input id="class-note" name="note" value={form.note} onChange={handleChange} placeholder="Mat 2" />
        </div>
      </div>

      <div className="button-row">
        <button type="submit">{editClass ? 'Save changes' : 'Add class'}</button>
        {editClass && (
          <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
}
