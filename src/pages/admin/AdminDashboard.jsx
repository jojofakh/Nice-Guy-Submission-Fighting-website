import { Link } from 'react-router';
import { dayName, dayNumber, formatDate, formatTime, sortClasses, toDateString } from '../../utils';

export default function AdminDashboard({ user, accounts, classes, announcements, attendance }) {
  const today = dayNumber(new Date());

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoString = toDateString(weekAgo);

  const members = accounts.filter(account => account.role === 'member');
  const activeClasses = classes.filter(c => !c.cancelled);
  const checkInsThisWeek = attendance.filter(record => record.date > weekAgoString);
  const todaysClasses = sortClasses(classes.filter(c => c.day === today));
  const newestMembers = [...members].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <h1>Admin Overview</h1>
        <p>Signed in as {user.fullName}.</p>
      </div>

      <div className="card-grid">
        <div className="card">
          <p className="stat-label">Members</p>
          <p className="stat-number">{members.length}</p>
        </div>
        <div className="card">
          <p className="stat-label">Classes per week</p>
          <p className="stat-number">{activeClasses.length}</p>
          <p>{classes.length - activeClasses.length} cancelled</p>
        </div>
        <div className="card">
          <p className="stat-label">Check-ins (last 7 days)</p>
          <p className="stat-number">{checkInsThisWeek.length}</p>
        </div>
        <div className="card">
          <p className="stat-label">Announcements</p>
          <p className="stat-number">{announcements.length}</p>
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
          <div className="button-row">
            <Link to="/admin/attendance" className="button">Record attendance</Link>
            <Link to="/admin/classes" className="button button-outline">Manage classes</Link>
          </div>
        </section>

        <section className="card">
          <h2>Newest Members</h2>
          <ul className="list">
            {newestMembers.map(member => (
              <li key={member.id}>
                <span>
                  {member.fullName}
                  <div className="muted">{member.email}</div>
                </span>
                <span className="muted">{formatDate(member.joined)}</span>
              </li>
            ))}
          </ul>
          <div className="button-row">
            <Link to="/admin/announcements" className="button button-outline">Post an announcement</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
