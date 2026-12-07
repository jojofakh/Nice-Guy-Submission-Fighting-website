import { useSearchParams } from 'react-router';
import { CLASS_TYPES, DAY_NAMES, dayNumber, formatTime, sortClasses, typeLabel } from '../../utils';

export default function Schedule({ classes }) {
  // The filter is kept in the URL (?type=mma), like the task-manager "view" filter.
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get('type') ?? 'all';
  const today = dayNumber(new Date());

  const visibleClasses = sortClasses(
    classes.filter(c => type === 'all' || c.type === type)
  );

  function handleTypeChange(event) {
    const value = event.target.value;
    if (value === 'all') setSearchParams({});
    else setSearchParams({ type: value });
  }

  return (
    <div>
      <div className="page-header">
        <h1>Class Schedule</h1>
        <p>The weekly timetable. Today is outlined in red.</p>
      </div>

      <div className="filters">
        <div className="form-field">
          <label htmlFor="type">Show</label>
          <select id="type" value={type} onChange={handleTypeChange}>
            <option value="all">All classes</option>
            {CLASS_TYPES.map(item => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="week">
        {DAY_NAMES.map((name, index) => {
          const day = index + 1;
          const dayClasses = visibleClasses.filter(c => c.day === day);

          return (
            <div key={name} className={day === today ? 'day today' : 'day'}>
              <h3>{name}</h3>
              {dayClasses.length === 0 && <p className="muted">No classes</p>}
              {dayClasses.map(c => (
                <div key={c.id} className="session">
                  <p className="class-time">{formatTime(c.time)}</p>
                  <p className={c.cancelled ? 'cancelled' : ''}>{c.name}</p>
                  <p className="note">
                    {typeLabel(c.type)}
                    {c.note && ` · ${c.note}`}
                  </p>
                  {c.cancelled && <span className="badge badge-red">Cancelled</span>}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
