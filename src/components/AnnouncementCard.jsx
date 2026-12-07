import { categoryLabel, formatDate } from '../utils';

export default function AnnouncementCard({ announcement, children }) {
  const isClosure = announcement.category === 'closure';

  return (
    <article className="card announcement">
      <div className="announcement-meta">
        <span className={isClosure ? 'badge badge-red' : 'badge'}>
          {categoryLabel(announcement.category)}
        </span>
        <span>{formatDate(announcement.date)}</span>
      </div>
      <h3>{announcement.title}</h3>
      <p>{announcement.body}</p>
      {/* Admin pages pass Edit/Delete buttons in as children. */}
      {children}
    </article>
  );
}
