import { useState } from 'react';
import { dayName, dayNumber, formatDate, formatTime, parseDate } from '../../utils';

export default function MyAttendance({ user, classes, attendance }) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Only this member's records, newest first, inside the chosen dates.
  // Dates are "YYYY-MM-DD" strings, so comparing them as text works.
  const myRecords = attendance
    .filter(record => record.memberId === user.id)
    .filter(record => !fromDate || record.date >= fromDate)
    .filter(record => !toDate || record.date <= toDate)
    .sort((a, b) => b.date.localeCompare(a.date));

  function clearFilters() {
    setFromDate('');
    setToDate('');
  }

  return (
    <div>
      <div className="page-header">
        <h1>My Attendance</h1>
        <p>Every class you've been checked in to.</p>
      </div>

      <div className="filters">
        <div className="form-field">
          <label htmlFor="from">From</label>
          <input id="from" type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="to">To</label>
          <input id="to" type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
        </div>
        <button type="button" className="secondary" onClick={clearFilters}>Clear</button>
      </div>

      <p>
        <strong>{myRecords.length}</strong> {myRecords.length === 1 ? 'visit' : 'visits'}
      </p>

      {myRecords.length === 0 ? (
        <p className="muted">No attendance for these dates.</p>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Day</th>
                <th>Class</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {myRecords.map(record => {
                const gymClass = classes.find(c => c.id === record.classId);
                return (
                  <tr key={record.id}>
                    <td>{formatDate(record.date)}</td>
                    <td>{dayName(dayNumber(parseDate(record.date)))}</td>
                    <td>{gymClass ? gymClass.name : 'Removed class'}</td>
                    <td>{gymClass ? formatTime(gymClass.time) : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
