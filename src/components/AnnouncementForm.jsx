import { useState } from 'react';
import { CATEGORIES } from '../utils';

const emptyAnnouncement = { title: '', body: '', category: 'general' };

// Used for both publishing and editing, like ClassForm.
export default function AnnouncementForm({ editAnnouncement, onSave, onCancel }) {
  const [form, setForm] = useState(editAnnouncement || emptyAnnouncement);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Enter a title.';
    if (!form.body.trim()) newErrors.body = 'Write the announcement.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onSave({ ...form, title: form.title.trim(), body: form.body.trim() });
    if (!editAnnouncement) setForm(emptyAnnouncement);
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>{editAnnouncement ? 'Edit Announcement' : 'New Announcement'}</h2>

      <div className="form-field">
        <label htmlFor="ann-title">Title</label>
        <input id="ann-title" name="title" value={form.title} onChange={handleChange} />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="ann-category">Category</label>
        <select id="ann-category" name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map(item => (
            <option key={item.value} value={item.value}>{item.label}</option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="ann-body">Message</label>
        <textarea id="ann-body" name="body" value={form.body} onChange={handleChange} />
        {errors.body && <p className="field-error">{errors.body}</p>}
      </div>

      <div className="button-row">
        <button type="submit">{editAnnouncement ? 'Save changes' : 'Publish'}</button>
        {editAnnouncement && (
          <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
}
