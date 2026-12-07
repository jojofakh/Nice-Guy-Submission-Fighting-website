import { Link } from 'react-router';
import AnnouncementCard from '../../components/AnnouncementCard';
import {
  dayName,
  dayNumber,
  formatTime,
  sortAnnouncements,
  sortClasses,
  todayString
} from '../../utils';

export default function Dashboard({ user, classes, announcements, attendance }) {
  const today = dayNumber(new Date());
  const thisMonth = todayString().slice(0, 7); // "2026-12"

  const todaysClasses = sortClasses(classes.filter(c => c.day === today));
  const myVisits = attendance.filter(record => record.memberId === user.id);
  const visitsThisMonth = myVisits.filter(record => record.date.startsWith(thisMonth));
  const latest = sortAnnouncements(announcements).slice(0, 2);
  const firstName = user.fullName.split(' ')[0];

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {firstName}</h1>
        <p>Here's what's happening at the gym.</p>
      </div>

      <div className="card-grid">
        <div className="card">
          <p className="stat-label">Visits this month</p>
          <p className="stat-number">{visitsThisMonth.length}</p>
        </div>
        <div className="card">
          <p className="stat-label">Total visits</p>
          <p className="stat-number">{myVisits.length}</p>
        </div>
        <div className="card">
          <p className="stat-label">Classes today</p>
          <p className="stat-number">{todaysClasses.filter(c => !c.cancelled).length}</p>
        </div>
      </div>

      <div className="two-columns">
        <section className="card">
          <h2>Today's Classes</h2>
          <p className="muted">{dayName(today)}</p>
          {todaysClasses.length === 0 ? (
            <p>No classes today.</p>
          ) : (
            <ul className="list">
              {todaysClasses.map(c => (
                <li key={c.id}>
                  <span className="class-time">{formatTime(c.time)}</span>
                  <span className={c.cancelled ? 'cancelled' : ''}>{c.name}</span>
                  {c.cancelled && <span className="badge badge-red">Cancelled</span>}
                </li>
              ))}
            </ul>
          )}
          <p><Link to="/member/schedule">Full schedule</Link></p>
        </section>

        <section>
          <h2>Latest News</h2>
          {latest.map(item => (
            <AnnouncementCard key={item.id} announcement={item} />
          ))}
          <Link to="/member/announcements">All announcements</Link>
        </section>
      </div>
    </div>
  );
}
