import { useState } from 'react';
import AnnouncementForm from '../../components/AnnouncementForm';
import AnnouncementCard from '../../components/AnnouncementCard';
import { sortAnnouncements } from '../../utils';

export default function ManageAnnouncements({ announcements, onAddAnnouncement, onUpdateAnnouncement, onDeleteAnnouncement }) {
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  function handleSave(data) {
    if (editing) {
      onUpdateAnnouncement(data);
      setMessage('Announcement updated.');
      setEditing(null);
    } else {
      onAddAnnouncement(data);
      setMessage('Announcement published. Members can see it now.');
    }
  }

  function handleDelete(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    onDeleteAnnouncement(item.id);
    if (editing && editing.id === item.id) setEditing(null);
    setMessage('Announcement deleted.');
  }

  function handleEdit(item) {
    setEditing(item);
    window.scrollTo(0, 0); // The form is at the top of the page.
  }

  return (
    <div>
      <div className="page-header">
        <h1>Manage Announcements</h1>
        <p>Post closures, schedule changes, tournaments and other news.</p>
      </div>

      {message && <p role="status" className="success">{message}</p>}

      <AnnouncementForm
        key={editing ? editing.id : 'new'}
        editAnnouncement={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />

      <h2 className="section-title">Published ({announcements.length})</h2>
      {announcements.length === 0 && <p className="muted">Nothing published yet.</p>}
      {sortAnnouncements(announcements).map(item => (
        <AnnouncementCard key={item.id} announcement={item}>
          <div className="actions">
            <button type="button" className="small secondary" onClick={() => handleEdit(item)}>Edit</button>
            <button type="button" className="small danger" onClick={() => handleDelete(item)}>Delete</button>
          </div>
        </AnnouncementCard>
      ))}
    </div>
  );
}
