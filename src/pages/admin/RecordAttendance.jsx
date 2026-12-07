import { useState } from 'react';
import { dayName, dayNumber, formatDate, formatTime, parseDate, sortClasses, todayString } from '../../utils';

export default function RecordAttendance({ classes, accounts, attendance, onSaveAttendance }) {
  const members = accounts
    .filter(account => account.role === 'member')
    .sort((a, b) => a.fullName.localeCompare(b.fullName));

  // Classes that run on the weekday of the given date (not cancelled ones).
  function classesOn(date) {
    const day = dayNumber(parseDate(date));
    return sortClasses(classes.filter(c => c.day === day && !c.cancelled));
  }

  // IDs of the members already saved for this class on this date.
  function savedMemberIds(classId, date) {
    return attendance
      .filter(record => record.classId === classId && record.date === date)
      .map(record => record.memberId);
  }

  const startDate = todayString();
  const startClasses = classesOn(startDate);
  const startClassId = startClasses.length > 0 ? startClasses[0].id : null;

  const [date, setDate] = useState(startDate);
  const [classId, setClassId] = useState(startClassId);
  const [checked, setChecked] = useState(startClassId ? savedMemberIds(startClassId, startDate) : []);
  const [message, setMessage] = useState('');

  const dayClasses = classesOn(date);

  // A new date: pick that day's first class and load who is saved for it.
  function handleDateChange(event) {
    const newDate = event.target.value;
    if (!newDate) return;
    const list = classesOn(newDate);
    const newClassId = list.length > 0 ? list[0].id : null;
    setDate(newDate);
    setClassId(newClassId);
    setChecked(newClassId ? savedMemberIds(newClassId, newDate) : []);
    setMessage('');
  }

  function handleClassChange(event) {
    const newClassId = Number(event.target.value);
    setClassId(newClassId);
    setChecked(savedMemberIds(newClassId, date));
    setMessage('');
  }

  function toggleMember(memberId) {
    setChecked(prev =>
      prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
    );
  }

  function handleSave(event) {
    event.preventDefault();
    onSaveAttendance(classId, date, checked);
    const gymClass = classes.find(c => c.id === classId);
    setMessage(`Saved ${checked.length} members for ${gymClass.name} on ${formatDate(date)}.`);
  }

  // The checkboxes are different from what's saved when the counts differ
  // or someone checked isn't saved yet.
  const saved = classId ? savedMemberIds(classId, date) : [];
  const hasChanges = saved.length !== checked.length || checked.some(id => !saved.includes(id));

  return (
    <div>
      <div className="page-header">
        <h1>Record Attendance</h1>
        <p>Pick a date and class, check who was there, then save. Saving again fixes mistakes.</p>
      </div>

      <div className="filters">
        <div className="form-field">
          <label htmlFor="att-date">Date</label>
          <input id="att-date" type="date" value={date} max={todayString()} onChange={handleDateChange} />
        </div>
        <div className="form-field">
          <label htmlFor="att-class">Class</label>
          <select id="att-class" value={classId ?? ''} onChange={handleClassChange} disabled={dayClasses.length === 0}>
            {dayClasses.length === 0 && <option value="">No classes</option>}
            {dayClasses.map(c => (
              <option key={c.id} value={c.id}>{formatTime(c.time)} - {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {message && <p role="status" className="success">{message}</p>}

      {dayClasses.length === 0 ? (
        <p className="muted">There are no classes on {dayName(dayNumber(parseDate(date)))}s.</p>
      ) : (
        <form className="card" onSubmit={handleSave}>
          <h2>Roster</h2>
          <p className="muted">{checked.length} of {members.length} members checked in</p>

          <ul className="checklist">
            {members.map(member => (
              <li key={member.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked.includes(member.id)}
                    onChange={() => toggleMember(member.id)}
                  />
                  {member.fullName}
                </label>
              </li>
            ))}
          </ul>

          <div className="button-row">
            <button type="submit" disabled={!hasChanges}>Save attendance</button>
            <button
              type="button"
              className="secondary"
              disabled={!hasChanges}
              onClick={() => setChecked(saved)}
            >
              Discard changes
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
