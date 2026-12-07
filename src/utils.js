// Small helpers for days, dates and times used on several pages.

// Classes store the day as a number: 1 = Monday ... 7 = Sunday.
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const CLASS_TYPES = [
  { value: 'jiu-jitsu', label: 'Jiu Jitsu' },
  { value: 'kickboxing', label: 'Kickboxing' },
  { value: 'mma', label: 'MMA' },
  { value: 'wrestling', label: 'Wrestling' },
  { value: 'kids', label: 'Kids' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'open-mat', label: 'Open Mat' }
];

export const CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'closure', label: 'Closure' },
  { value: 'schedule', label: 'Schedule' },
  { value: 'tournament', label: 'Tournament' }
];

export function dayName(day) {
  return DAY_NAMES[day - 1];
}

// JavaScript's getDay() gives 0 for Sunday, so turn Sunday into 7.
export function dayNumber(date) {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

// "2026-12-06" style string, using the computer's local date.
export function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayString() {
  return toDateString(new Date());
}

// Turns "2026-12-06" back into a Date (at midnight local time).
export function parseDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// "Dec 6, 2026"
export function formatDate(dateString) {
  return parseDate(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

// "17:00" -> "5:00 PM"
export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export function typeLabel(type) {
  const found = CLASS_TYPES.find(item => item.value === type);
  return found ? found.label : type;
}

export function categoryLabel(category) {
  const found = CATEGORIES.find(item => item.value === category);
  return found ? found.label : category;
}

// Sorts classes by day, then by start time. Returns a new array.
export function sortClasses(classes) {
  return [...classes].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return a.time.localeCompare(b.time);
  });
}

// Newest announcement first.
export function sortAnnouncements(announcements) {
  return [...announcements].sort((a, b) => b.date.localeCompare(a.date));
}
