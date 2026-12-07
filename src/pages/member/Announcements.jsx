import { useState } from 'react';
import AnnouncementCard from '../../components/AnnouncementCard';
import { CATEGORIES, sortAnnouncements } from '../../utils';

export default function Announcements({ announcements }) {
  const [category, setCategory] = useState('all');

  const visible = sortAnnouncements(
    announcements.filter(item => category === 'all' || item.category === category)
  );

  const tabs = [{ value: 'all', label: 'All' }, ...CATEGORIES];

  return (
    <div>
      <div className="page-header">
        <h1>Announcements</h1>
        <p>Closures, schedule changes, tournaments and other gym news.</p>
      </div>

      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.value}
            type="button"
            className={category === tab.value ? 'active' : ''}
            onClick={() => setCategory(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="muted">No announcements in this category.</p>
      ) : (
        visible.map(item => <AnnouncementCard key={item.id} announcement={item} />)
      )}
    </div>
  );
}
